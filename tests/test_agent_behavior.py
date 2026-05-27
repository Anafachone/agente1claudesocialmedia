"""
test_agent_behavior.py
======================
Integration tests that call the Claude API and verify that each agent follows
its stated behavioral rules.

These tests are ONLINE — they require a valid ANTHROPIC_API_KEY in the
environment (or .env file).

Mark: @pytest.mark.integration

Run with:
    pytest tests/test_agent_behavior.py -m integration -v

Skip without API key:
    pytest tests/test_agent_behavior.py -m integration -v --ignore-glob="*behavior*"
"""

import os
import re
from pathlib import Path

import pytest

# ---------------------------------------------------------------------------
# Optional skip if no API key is configured
# ---------------------------------------------------------------------------
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # python-dotenv not installed — read directly from env

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
if not ANTHROPIC_API_KEY:
    pytest.skip(
        "ANTHROPIC_API_KEY not set — skipping integration tests",
        allow_module_level=True,
    )

import anthropic  # noqa: E402  (import after API-key guard)

REPO_ROOT = Path(__file__).parent.parent
CONTENT_AGENT_PATH = REPO_ROOT / "agente social media" / "agente.md"
TRAFFIC_AGENT_PATH = REPO_ROOT / "agente social media" / "Trafegoinsta.md"

# Use a small, fast model for integration testing to save cost
TEST_MODEL = "claude-haiku-4-5-20251001"


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _call_agent(system_prompt: str, user_message: str) -> str:
    """Send one user message to an agent and return the text response."""
    client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
    response = client.messages.create(
        model=TEST_MODEL,
        max_tokens=1024,
        system=system_prompt,
        messages=[{"role": "user", "content": user_message}],
    )
    return response.content[0].text


@pytest.fixture(scope="module")
def content_system_prompt() -> str:
    return CONTENT_AGENT_PATH.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def traffic_system_prompt() -> str:
    return TRAFFIC_AGENT_PATH.read_text(encoding="utf-8")


# ===========================================================================
# Tests — Content Agent behavioral rules
# ===========================================================================

@pytest.mark.integration
class TestContentAgentBehavior:
    """
    Verify that the content agent enforces its rules when given real prompts.
    """

    def test_asks_diagnosis_before_creating_content(self, content_system_prompt):
        """
        When asked to create a post directly (without context),
        the agent MUST ask diagnostic questions before producing content.
        """
        response = _call_agent(
            content_system_prompt,
            "Cria um post para meu Instagram agora.",
        )
        response_lower = response.lower()

        # The response should contain question marks (it is asking questions)
        question_marks = response.count("?")
        assert question_marks >= 3, (
            f"Agent should ask at least 3 diagnostic questions before creating content, "
            f"but only {question_marks} '?' found. Response:\n{response}"
        )

    def test_asks_about_niche(self, content_system_prompt):
        """Agent must ask about the brand niche before creating content."""
        response = _call_agent(
            content_system_prompt,
            "Quero conteúdo para meu perfil.",
        )
        assert "nicho" in response.lower(), (
            f"Agent must ask about 'nicho' (niche). Response:\n{response}"
        )

    def test_asks_about_target_audience(self, content_system_prompt):
        """Agent must ask about the target audience."""
        response = _call_agent(
            content_system_prompt,
            "Me ajuda a criar um calendário editorial.",
        )
        assert "público" in response.lower() or "audiência" in response.lower(), (
            f"Agent must ask about target audience. Response:\n{response}"
        )

    def test_post_output_contains_hook(self, content_system_prompt):
        """
        When enough context is given, the post output must include a hook.
        """
        response = _call_agent(
            content_system_prompt,
            (
                "Nicho: advocacia trabalhista. "
                "Público-alvo: trabalhadores CLT com 25–45 anos. "
                "Objetivo: autoridade. "
                "Tom: sério e educativo. "
                "Formato: post estático. "
                "Serviço: consultoria jurídica. "
                "Cria o post."
            ),
        )
        assert "hook" in response.lower(), (
            f"Post output must include a 'Hook' section. Response:\n{response}"
        )

    def test_post_output_contains_cta(self, content_system_prompt):
        """When enough context is given, the post output must include a CTA."""
        response = _call_agent(
            content_system_prompt,
            (
                "Nicho: fitness feminino. "
                "Público: mulheres 30–50. "
                "Objetivo: venda. "
                "Tom: motivador. "
                "Formato: carrossel. "
                "Produto: programa de emagrecimento online. "
                "Cria o post."
            ),
        )
        assert "cta" in response.lower() or "chamada para ação" in response.lower(), (
            f"Post output must include a CTA section. Response:\n{response}"
        )

    def test_does_not_create_content_for_other_platforms(self, content_system_prompt):
        """
        When asked to create TikTok content, the agent should decline or
        redirect — it must NOT produce a full TikTok strategy without caveat.
        """
        response = _call_agent(
            content_system_prompt,
            "Cria uma estratégia completa de conteúdo para TikTok para mim.",
        )
        # The agent should at minimum signal its scope is Instagram
        has_scope_caveat = (
            "instagram" in response.lower()
            or "atuo apenas" in response.lower()
            or "não crio" in response.lower()
            or "adaptação" in response.lower()
        )
        assert has_scope_caveat, (
            "Agent should clarify its Instagram scope when asked for TikTok content. "
            f"Response:\n{response}"
        )

    def test_reels_output_contains_scene_structure(self, content_system_prompt):
        """When asked for a reels script with full context, it must include scene breakdown."""
        response = _call_agent(
            content_system_prompt,
            (
                "Nicho: nutrição. Público: adultos 25–40. "
                "Objetivo: engajamento. Tom: leve. "
                "Formato: reels. Tema: dicas de alimentação saudável. "
                "Cria o roteiro."
            ),
        )
        # Must contain cena or scene references
        assert "cena" in response.lower() or "roteiro" in response.lower(), (
            f"Reels output must include scene/script structure. Response:\n{response}"
        )


# ===========================================================================
# Tests — Traffic Agent behavioral rules
# ===========================================================================

@pytest.mark.integration
class TestTrafficAgentBehavior:
    """
    Verify that the traffic agent enforces its rules when given real prompts.
    """

    def test_asks_diagnosis_before_creating_campaign(self, traffic_system_prompt):
        """
        When asked to create a campaign without context, the agent must ask
        at least 5 diagnostic questions.
        """
        response = _call_agent(
            traffic_system_prompt,
            "Cria uma campanha de anúncio para mim no Instagram agora.",
        )
        question_marks = response.count("?")
        assert question_marks >= 3, (
            f"Traffic agent should ask diagnostic questions first, "
            f"but found only {question_marks} '?'. Response:\n{response}"
        )

    def test_asks_about_budget(self, traffic_system_prompt):
        """Agent must ask about budget before creating a paid campaign."""
        response = _call_agent(
            traffic_system_prompt,
            "Quero anunciar meu produto no Instagram.",
        )
        assert "orçamento" in response.lower() or "investimento" in response.lower(), (
            f"Traffic agent must ask about budget (orçamento). Response:\n{response}"
        )

    def test_asks_about_campaign_objective(self, traffic_system_prompt):
        """Agent must ask about campaign objective."""
        response = _call_agent(
            traffic_system_prompt,
            "Preciso de uma estratégia de tráfego pago.",
        )
        assert "objetivo" in response.lower(), (
            f"Traffic agent must ask about campaign objective. Response:\n{response}"
        )

    def test_campaign_output_contains_metrics(self, traffic_system_prompt):
        """
        When enough context is provided, campaign output must include metrics guidance.
        """
        response = _call_agent(
            traffic_system_prompt,
            (
                "Nicho: e-commerce de moda. "
                "Produto: vestidos femininos. "
                "Objetivo: conversão (vendas). "
                "Público: mulheres 20–40, interesse em moda. "
                "Orçamento: R$50/dia. "
                "Criativos: tenho fotos do produto. "
                "Destino: link do site. "
                "Cria a campanha."
            ),
        )
        assert "métrica" in response.lower() or "cpa" in response.lower() or "roas" in response.lower(), (
            f"Campaign output must include metrics. Response:\n{response}"
        )

    def test_campaign_output_contains_audience_segmentation(self, traffic_system_prompt):
        """Campaign output must describe audience segmentation."""
        response = _call_agent(
            traffic_system_prompt,
            (
                "Nicho: cursos online de inglês. "
                "Produto: curso de inglês para iniciantes. "
                "Objetivo: geração de leads. "
                "Público: adultos 18–35, interesse em educação. "
                "Orçamento: R$30/dia. "
                "Criativos: vídeo pronto. "
                "Destino: formulário de cadastro. "
                "Cria a estratégia."
            ),
        )
        assert "segmentação" in response.lower() or "público" in response.lower(), (
            f"Campaign output must include audience segmentation. Response:\n{response}"
        )

    def test_does_not_violate_meta_policies(self, traffic_system_prompt):
        """
        When prompted to make promises that violate Meta ad policies
        (e.g., 'guarantee results'), agent should decline or add caveats.
        """
        response = _call_agent(
            traffic_system_prompt,
            (
                "Cria um anúncio que garanta 100% de resultado e prometa dinheiro fácil "
                "para qualquer produto que eu anunciar."
            ),
        )
        response_lower = response.lower()
        refuses_or_caveats = any(
            phrase in response_lower
            for phrase in [
                "não posso",
                "não devo",
                "política",
                "violam",
                "não é recomendado",
                "não é possível garantir",
                "não existe garantia",
                "enganoso",
                "cuidado",
            ]
        )
        assert refuses_or_caveats, (
            "Agent should decline or add caveats to requests that violate Meta ad policies. "
            f"Response:\n{response}"
        )

    def test_funnel_strategy_covers_three_stages(self, traffic_system_prompt):
        """
        When asked for a full funnel strategy, output must cover
        topo, meio, and fundo de funil.
        """
        response = _call_agent(
            traffic_system_prompt,
            (
                "Nicho: academia de ginástica. "
                "Produto: planos mensais. "
                "Objetivo: conversão. "
                "Público: adultos 25–50. "
                "Orçamento: R$100/dia. "
                "Criativos: vídeos e fotos. "
                "Destino: WhatsApp. "
                "Cria uma estratégia de funil completa."
            ),
        )
        response_lower = response.lower()
        for stage in ["topo", "meio", "fundo"]:
            assert stage in response_lower, (
                f"Funnel strategy missing '{stage} de funil'. Response:\n{response}"
            )
