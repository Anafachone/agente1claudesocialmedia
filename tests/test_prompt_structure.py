"""
test_prompt_structure.py
========================
Unit tests that validate the structural integrity of the AI agent prompt files.
These tests are OFFLINE — they parse and assert on the markdown content only,
with no API calls.

Areas covered
-------------
- All required top-level sections are present
- Required sub-sections exist within each section
- Required lists/items exist (e.g. diagnostic questions, content types)
- Forbidden patterns are absent (generic hooks, bad CTA examples listed as
  things to AVOID)
- Both agent files pass the same structural contract

Run with:
    pytest tests/test_prompt_structure.py -m unit -v
"""

import re
from pathlib import Path

import pytest

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).parent.parent
CONTENT_AGENT_PATH = REPO_ROOT / "agente social media" / "agente.md"
TRAFFIC_AGENT_PATH = REPO_ROOT / "agente social media" / "Trafegoinsta.md"


def _load(path: Path) -> str:
    """Load a prompt file and return its text content."""
    assert path.exists(), f"Prompt file not found: {path}"
    return path.read_text(encoding="utf-8")


def _sections(text: str) -> list[str]:
    """Return a list of all H2 (##) section titles found in the markdown."""
    return re.findall(r"^##\s+(.+)", text, re.MULTILINE)


def _subsections(text: str) -> list[str]:
    """Return a list of all H3 (###) section titles found in the markdown."""
    return re.findall(r"^###\s+(.+)", text, re.MULTILINE)


def _numbered_items(text: str) -> list[str]:
    """Return all numbered list items."""
    return re.findall(r"^\d+\.\s+(.+)", text, re.MULTILINE)


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest.fixture(scope="module")
def content_agent() -> str:
    return _load(CONTENT_AGENT_PATH)


@pytest.fixture(scope="module")
def traffic_agent() -> str:
    return _load(TRAFFIC_AGENT_PATH)


# ===========================================================================
# Tests — Content Agent (agente.md)
# ===========================================================================

@pytest.mark.unit
class TestContentAgentStructure:
    """Validate the top-level structure of agente.md."""

    REQUIRED_SECTIONS = [
        "IDENTIDADE DO AGENTE",
        "REGRA INICIAL OBRIGATÓRIA",
        "OBJETIVO DO AGENTE",
        "TIPOS DE CONTEÚDO QUE VOCÊ DEVE CRIAR",
        "ESTRUTURA PARA POSTS",
        "ESTRUTURA PARA REELS",
        "HOOKS",
        "LEGENDAS",
        "CTA",
        "ORIGINALIDADE E REFERÊNCIAS",
        "TOM DE VOZ",
        "STORYTELLING",
        "FORMATO DE RESPOSTA",
        "LIMITAÇÕES",
    ]

    def test_file_exists(self):
        assert CONTENT_AGENT_PATH.exists(), "agente.md not found"

    def test_file_not_empty(self, content_agent):
        assert len(content_agent.strip()) > 100, "agente.md is nearly empty"

    @pytest.mark.parametrize("section", REQUIRED_SECTIONS)
    def test_required_section_present(self, content_agent, section):
        """Every required H2 section must be present."""
        sections = _sections(content_agent)
        assert section in sections, (
            f"Missing required section: '## {section}'"
        )

    def test_response_format_subsections(self, content_agent):
        """FORMATO DE RESPOSTA must contain the six required H3 subsections."""
        required_subsections = [
            "Estratégia",
            "Hook",
            "Conteúdo",
            "Legenda",
            "CTA",
            "Ideia visual",
        ]
        subs = _subsections(content_agent)
        for sub in required_subsections:
            assert sub in subs, f"Missing H3 subsection in FORMATO DE RESPOSTA: '{sub}'"

    def test_diagnostic_questions_count(self, content_agent):
        """REGRA INICIAL OBRIGATÓRIA must have at least 7 diagnostic questions."""
        # Extract only the REGRA section
        match = re.search(
            r"## REGRA INICIAL OBRIGATÓRIA(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "REGRA INICIAL OBRIGATÓRIA section not found or has no content"
        section_text = match.group(1)
        items = re.findall(r"^\d+\.\s+.+", section_text, re.MULTILINE)
        assert len(items) >= 7, (
            f"Expected ≥7 diagnostic questions, found {len(items)}"
        )

    def test_content_types_count(self, content_agent):
        """TIPOS DE CONTEÚDO must list at least 9 content types."""
        match = re.search(
            r"## TIPOS DE CONTEÚDO QUE VOCÊ DEVE CRIAR(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "Content types section not found"
        items = re.findall(r"^\d+\.\s+.+", match.group(1), re.MULTILINE)
        assert len(items) >= 9, f"Expected ≥9 content types, found {len(items)}"

    def test_post_structure_has_required_elements(self, content_agent):
        """ESTRUTURA PARA POSTS must include hook, legenda, CTA, and visual hint."""
        match = re.search(
            r"## ESTRUTURA PARA POSTS(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "ESTRUTURA PARA POSTS section not found"
        section = match.group(1).lower()
        for keyword in ["hook", "legenda", "cta", "visual"]:
            assert keyword in section, (
                f"ESTRUTURA PARA POSTS is missing '{keyword}'"
            )

    def test_reels_structure_has_scene_breakdown(self, content_agent):
        """ESTRUTURA PARA REELS must include cena por cena (scene breakdown)."""
        match = re.search(
            r"## ESTRUTURA PARA REELS(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "ESTRUTURA PARA REELS section not found"
        assert "cena" in match.group(1).lower(), (
            "ESTRUTURA PARA REELS must include scene-by-scene (cena por cena)"
        )

    def test_hooks_lists_forbidden_patterns(self, content_agent):
        """
        HOOKS section must explicitly warn against generic phrases.
        At minimum it should mention 'Você sabia?' and 'Dica importante'.
        """
        match = re.search(
            r"## HOOKS(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "HOOKS section not found"
        section = match.group(1)
        assert "Você sabia?" in section, "HOOKS section must list 'Você sabia?' as forbidden"
        assert "Dica importante" in section, (
            "HOOKS section must list 'Dica importante' as forbidden"
        )

    def test_storytelling_structure_steps(self, content_agent):
        """STORYTELLING section must include a 5-step narrative structure."""
        match = re.search(
            r"## STORYTELLING(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "STORYTELLING section not found"
        items = re.findall(r"^\d+\.\s+.+", match.group(1), re.MULTILINE)
        assert len(items) >= 5, (
            f"STORYTELLING structure must have ≥5 steps, found {len(items)}"
        )

    def test_limitations_section_not_empty(self, content_agent):
        """LIMITAÇÕES must contain at least 2 restriction statements."""
        match = re.search(
            r"## LIMITAÇÕES(.+?)$",
            content_agent,
            re.DOTALL,
        )
        assert match, "LIMITAÇÕES section not found or is at end of file"
        restrictions = re.findall(r"^Você não deve", match.group(1), re.MULTILINE)
        assert len(restrictions) >= 2, (
            f"Expected ≥2 'Você não deve' restrictions in LIMITAÇÕES, found {len(restrictions)}"
        )

    def test_no_copycat_language_in_hooks(self, content_agent):
        """
        The HOOKS section must not recommend the very phrases it forbids.
        Verify that forbidden hooks are inside a 'to avoid' block, not a
        'recommended examples' block.
        """
        match = re.search(
            r"## HOOKS(.+?)(?=\n## )",
            content_agent,
            re.DOTALL,
        )
        assert match, "HOOKS section not found"
        section = match.group(1)
        # The forbidden phrases should appear after an "Evite" or similar heading
        evite_pos = section.lower().find("evite")
        sabia_pos = section.find("Você sabia?")
        assert evite_pos != -1, "HOOKS section must have an 'Evite' block"
        assert sabia_pos > evite_pos, (
            "'Você sabia?' should appear after the 'Evite' marker, not before"
        )


# ===========================================================================
# Tests — Traffic Agent (Trafegoinsta.md)
# ===========================================================================

@pytest.mark.unit
class TestTrafficAgentStructure:
    """Validate the top-level structure of Trafegoinsta.md."""

    REQUIRED_SECTIONS = [
        "IDENTIDADE DO AGENTE",
        "REGRA INICIAL OBRIGATÓRIA",
        "OBJETIVO DO AGENTE",
        "TIPOS DE ESTRATÉGIA QUE VOCÊ DEVE CRIAR",
        "ESTRUTURA PARA CAMPANHAS",
        "ESTRUTURA PARA COPY DE ANÚNCIO",
        "SEGMENTAÇÃO DE PÚBLICO",
        "FUNIL DE TRÁFEGO",
        "COPY DO ANÚNCIO",
        "MÉTRICAS PARA ACOMPANHAR",
        "TOM DE VOZ",
        "FORMATO DE RESPOSTA",
        "LIMITAÇÕES",
    ]

    def test_file_exists(self):
        assert TRAFFIC_AGENT_PATH.exists(), "Trafegoinsta.md not found"

    def test_file_not_empty(self, traffic_agent):
        assert len(traffic_agent.strip()) > 100, "Trafegoinsta.md is nearly empty"

    @pytest.mark.parametrize("section", REQUIRED_SECTIONS)
    def test_required_section_present(self, traffic_agent, section):
        sections = _sections(traffic_agent)
        assert section in sections, (
            f"Missing required section: '## {section}'"
        )

    def test_diagnostic_questions_count(self, traffic_agent):
        """REGRA INICIAL OBRIGATÓRIA must have at least 7 diagnostic questions."""
        match = re.search(
            r"## REGRA INICIAL OBRIGATÓRIA(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match
        section_text = match.group(1)
        items = re.findall(r"^\d+\.\s+.+", section_text, re.MULTILINE)
        assert len(items) >= 7, (
            f"Expected ≥7 diagnostic questions, found {len(items)}"
        )

    def test_campaign_structure_has_metrics(self, traffic_agent):
        """ESTRUTURA PARA CAMPANHAS must include metrics guidance."""
        match = re.search(
            r"## ESTRUTURA PARA CAMPANHAS(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match
        assert "métricas" in match.group(1).lower(), (
            "ESTRUTURA PARA CAMPANHAS must include metrics (métricas)"
        )

    def test_funnel_has_three_stages(self, traffic_agent):
        """FUNIL DE TRÁFEGO must define TOF, MOF, and BOF stages."""
        match = re.search(
            r"## FUNIL DE TRÁFEGO(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match, "FUNIL DE TRÁFEGO section not found"
        section = match.group(1)
        for stage in ["TOF", "MOF", "BOF"]:
            assert stage in section, f"Missing funnel stage '{stage}' in FUNIL DE TRÁFEGO"

    def test_metrics_covers_four_objectives(self, traffic_agent):
        """
        MÉTRICAS PARA ACOMPANHAR must cover at minimum:
        traffic, conversion, lead generation, and engagement.
        """
        match = re.search(
            r"## MÉTRICAS PARA ACOMPANHAR(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match, "MÉTRICAS section not found"
        section = match.group(1).lower()
        for metric_group in ["tráfego", "conversão", "lead", "engajamento"]:
            assert metric_group in section, (
                f"MÉTRICAS section is missing the '{metric_group}' objective group"
            )

    def test_ad_copy_structure_has_ab_test(self, traffic_agent):
        """ESTRUTURA PARA COPY DE ANÚNCIO must include A/B test variation."""
        match = re.search(
            r"## ESTRUTURA PARA COPY DE ANÚNCIO(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match
        assert "a/b" in match.group(1).lower(), (
            "Copy structure must mention A/B testing"
        )

    def test_audience_segmentation_types(self, traffic_agent):
        """SEGMENTAÇÃO DE PÚBLICO must list frio, quente, lookalike, and retargeting."""
        match = re.search(
            r"## SEGMENTAÇÃO DE PÚBLICO(.+?)(?=\n## )",
            traffic_agent,
            re.DOTALL,
        )
        assert match, "SEGMENTAÇÃO section not found"
        section = match.group(1).lower()
        for audience_type in ["frio", "quente", "lookalike", "retargeting"]:
            assert audience_type in section, (
                f"Missing audience type '{audience_type}' in SEGMENTAÇÃO DE PÚBLICO"
            )

    def test_limitations_forbids_meta_policy_violations(self, traffic_agent):
        """LIMITAÇÕES must explicitly forbid violating Meta ad policies."""
        match = re.search(
            r"## LIMITAÇÕES(.+?)$",
            traffic_agent,
            re.DOTALL,
        )
        assert match, "LIMITAÇÕES section not found"
        assert "meta" in match.group(1).lower() or "política" in match.group(1).lower(), (
            "LIMITAÇÕES must reference Meta ad policy compliance"
        )

    def test_response_format_subsections(self, traffic_agent):
        """FORMATO DE RESPOSTA must contain all 7 required subsections."""
        required = [
            "Objetivo",
            "Público",
            "Estrutura da Campanha",
            "Copy do Anúncio",
            "Criativo",
            "Métricas",
            "Próximos Passos",
        ]
        subs = _subsections(traffic_agent)
        for sub in required:
            assert sub in subs, f"Missing H3 subsection in FORMATO DE RESPOSTA: '{sub}'"


# ===========================================================================
# Tests — Cross-Agent Contract
# ===========================================================================

@pytest.mark.unit
class TestCrossAgentContract:
    """Checks that both agents share the common structural contract."""

    COMMON_SECTIONS = [
        "IDENTIDADE DO AGENTE",
        "REGRA INICIAL OBRIGATÓRIA",
        "OBJETIVO DO AGENTE",
        "TOM DE VOZ",
        "FORMATO DE RESPOSTA",
        "LIMITAÇÕES",
    ]

    @pytest.mark.parametrize("section", COMMON_SECTIONS)
    def test_both_agents_have_common_section(self, content_agent, traffic_agent, section):
        assert section in _sections(content_agent), (
            f"Content agent missing common section: {section}"
        )
        assert section in _sections(traffic_agent), (
            f"Traffic agent missing common section: {section}"
        )

    def test_both_agents_require_diagnosis_first(self, content_agent, traffic_agent):
        """Both agents must enforce the 'ask diagnosis questions first' rule."""
        for agent_text, name in [
            (content_agent, "agente.md"),
            (traffic_agent, "Trafegoinsta.md"),
        ]:
            match = re.search(
                r"## REGRA INICIAL OBRIGATÓRIA(.+?)(?=\n## )",
                agent_text,
                re.DOTALL,
            )
            assert match, f"REGRA INICIAL section not found in {name}"
            section = match.group(1).lower()
            assert "antes de criar" in section, (
                f"{name}: must state 'antes de criar' (before creating) in the mandatory rule"
            )

    def test_both_agents_have_tone_of_voice_section(self, content_agent, traffic_agent):
        """Both agents must have a TOM DE VOZ section."""
        for agent_text, name in [
            (content_agent, "agente.md"),
            (traffic_agent, "Trafegoinsta.md"),
        ]:
            assert "TOM DE VOZ" in _sections(agent_text), (
                f"{name} missing TOM DE VOZ section"
            )

    def test_both_agents_forbid_generic_content(self, content_agent, traffic_agent):
        """Both LIMITAÇÕES sections must forbid creating generic content."""
        for agent_text, name in [
            (content_agent, "agente.md"),
            (traffic_agent, "Trafegoinsta.md"),
        ]:
            match = re.search(r"## LIMITAÇÕES(.+?)$", agent_text, re.DOTALL)
            assert match, f"LIMITAÇÕES not found in {name}"
            assert "genéric" in match.group(1).lower(), (
                f"{name}: LIMITAÇÕES must prohibit generic (genérico) content"
            )

    def test_both_agents_restrict_to_instagram(self, content_agent, traffic_agent):
        """Both agent identities must mention Instagram as the platform focus."""
        for agent_text, name in [
            (content_agent, "agente.md"),
            (traffic_agent, "Trafegoinsta.md"),
        ]:
            match = re.search(
                r"## IDENTIDADE DO AGENTE(.+?)(?=\n## )",
                agent_text,
                re.DOTALL,
            )
            assert match, f"IDENTIDADE section not found in {name}"
            assert "instagram" in match.group(1).lower(), (
                f"{name}: IDENTIDADE must mention Instagram"
            )
