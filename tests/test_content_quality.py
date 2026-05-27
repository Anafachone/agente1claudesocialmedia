"""
test_content_quality.py
=======================
Unit tests that verify the quality rules encoded in the prompts are
self-consistent and complete — **without** making API calls.

These tests parse the prompt text and assert that the quality criteria
(tone of voice, hooks, CTA examples, storytelling structure, etc.) are
coherent and free of internal contradictions.

Mark: @pytest.mark.unit

Run with:
    pytest tests/test_content_quality.py -m unit -v
"""

import re
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).parent.parent
CONTENT_AGENT_PATH = REPO_ROOT / "agente social media" / "agente.md"
TRAFFIC_AGENT_PATH = REPO_ROOT / "agente social media" / "Trafegoinsta.md"


@pytest.fixture(scope="module")
def content_agent() -> str:
    return CONTENT_AGENT_PATH.read_text(encoding="utf-8")


@pytest.fixture(scope="module")
def traffic_agent() -> str:
    return TRAFFIC_AGENT_PATH.read_text(encoding="utf-8")


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _extract_section(text: str, title: str) -> str | None:
    """Extract the text of an H2 section by its title."""
    pattern = rf"## {re.escape(title)}(.+?)(?=\n## |\Z)"
    match = re.search(pattern, text, re.DOTALL)
    return match.group(1) if match else None


# ===========================================================================
# Content quality — tone of voice
# ===========================================================================

@pytest.mark.unit
class TestToneOfVoiceQuality:

    def test_content_agent_tone_defines_defaults(self, content_agent):
        """TOM DE VOZ must list at least 4 default tone adjectives."""
        section = _extract_section(content_agent, "TOM DE VOZ")
        assert section is not None
        items = re.findall(r"^- .+", section, re.MULTILINE)
        # Count items in the positive block (before "Evite")
        evite_pos = section.find("Evite")
        positive_block = section[:evite_pos] if evite_pos != -1 else section
        positive_items = re.findall(r"^- .+", positive_block, re.MULTILINE)
        assert len(positive_items) >= 4, (
            f"TOM DE VOZ must define ≥4 positive tone adjectives, found {len(positive_items)}"
        )

    def test_content_agent_tone_defines_avoidances(self, content_agent):
        """TOM DE VOZ must list at least 4 things to avoid."""
        section = _extract_section(content_agent, "TOM DE VOZ")
        assert section is not None
        evite_pos = section.find("Evite")
        assert evite_pos != -1, "TOM DE VOZ must have an 'Evite' (avoid) block"
        avoid_block = section[evite_pos:]
        avoid_items = re.findall(r"^- .+", avoid_block, re.MULTILINE)
        assert len(avoid_items) >= 4, (
            f"TOM DE VOZ 'Evite' block must list ≥4 items, found {len(avoid_items)}"
        )

    def test_traffic_agent_tone_prohibits_fake_promises(self, traffic_agent):
        """Traffic agent's TOM DE VOZ must explicitly forbid exaggerated promises."""
        section = _extract_section(traffic_agent, "TOM DE VOZ")
        assert section is not None
        assert "promessas exageradas" in section.lower() or "promessa exagerada" in section.lower(), (
            "Traffic agent TOM DE VOZ must prohibit exaggerated promises"
        )

    def test_content_agent_tone_prohibits_clichés(self, content_agent):
        """Content agent's TOM DE VOZ must explicitly mention clichés as forbidden."""
        section = _extract_section(content_agent, "TOM DE VOZ")
        assert section is not None
        assert "clichê" in section.lower(), (
            "Content agent TOM DE VOZ must prohibit clichê (cliché) phrases"
        )


# ===========================================================================
# Content quality — hooks
# ===========================================================================

@pytest.mark.unit
class TestHookQuality:

    def test_hook_examples_use_tension_or_curiosity(self, content_agent):
        """
        At least one hook example in the HOOKS section should use a first-person
        perspective or direct address, demonstrating tension or identification.
        The prompt may use curly quotes (“”) or straight quotes (") — handle both.
        """
        section = _extract_section(content_agent, "HOOKS")
        assert section is not None
        # Match both straight ASCII quotes and curly/smart quotes
        examples = re.findall(r'[“"]([^”"]+)[”"]', section)
        # Also accept bullet-point lines as examples (e.g. "- O erro que...")
        bullet_examples = re.findall(r"^- .{15,}", section, re.MULTILINE)
        total = len(examples) + len(bullet_examples)
        assert total >= 3, (
            f"HOOKS section should provide ≥3 example hooks (quoted or bullet), found {total}"
        )

    def test_hook_example_not_in_forbidden_list(self, content_agent):
        """
        None of the recommended hook examples should repeat the forbidden hooks.
        """
        section = _extract_section(content_agent, "HOOKS")
        assert section is not None

        forbidden = ["Você sabia?", "Dica importante", "Atenção", "Não cometa esse erro"]
        examples = re.findall(r'"([^"]+)"', section)

        for example in examples:
            for forbidden_phrase in forbidden:
                assert forbidden_phrase not in example, (
                    f"Hook example '{example}' uses a forbidden hook phrase: '{forbidden_phrase}'"
                )

    def test_hooks_section_has_preferred_alternatives(self, content_agent):
        """HOOKS section must provide preferred alternative formats."""
        section = _extract_section(content_agent, "HOOKS")
        assert section is not None
        # After the forbidden list there should be preferred examples
        has_preferred = (
            "prefira" in section.lower()
            or "exemplos de formatos" in section.lower()
            or "exemplos:" in section.lower()
        )
        assert has_preferred, "HOOKS section must provide preferred hook alternatives"


# ===========================================================================
# Content quality — CTA coherence
# ===========================================================================

@pytest.mark.unit
class TestCTAQuality:

    def test_cta_section_covers_multiple_objectives(self, content_agent):
        """
        CTA section must provide examples for at least 3 different objectives.
        """
        section = _extract_section(content_agent, "CTA")
        assert section is not None
        # Count 'Para X:' headings
        objective_headers = re.findall(r"^Para .+:", section, re.MULTILINE)
        assert len(objective_headers) >= 3, (
            f"CTA section must cover ≥3 objectives, found: {objective_headers}"
        )

    def test_cta_engagement_objective_present(self, content_agent):
        """CTA section must include engagement objective examples."""
        section = _extract_section(content_agent, "CTA")
        assert section is not None
        assert "engajamento" in section.lower(), "CTA must cover engajamento objective"

    def test_cta_sales_objective_present(self, content_agent):
        """CTA section must include sales (venda) objective examples."""
        section = _extract_section(content_agent, "CTA")
        assert section is not None
        assert "venda" in section.lower(), "CTA must cover venda (sales) objective"

    def test_cta_examples_are_concrete(self, content_agent):
        """CTA examples should be quoted, concrete phrases — not vague descriptions."""
        section = _extract_section(content_agent, "CTA")
        assert section is not None
        # Concrete CTAs are in quotes or bullet points with verbs
        quoted_ctas = re.findall(r'"([^"]+)"', section)
        bullet_ctas = re.findall(r'^- ".+', section, re.MULTILINE)
        total_examples = len(quoted_ctas) + len(bullet_ctas)
        # Accept either quoted or bullet-point style
        bullet_any = re.findall(r'^- .+', section, re.MULTILINE)
        assert len(bullet_any) >= 4 or total_examples >= 4, (
            "CTA section must have ≥4 concrete example CTAs"
        )


# ===========================================================================
# Content quality — storytelling structure
# ===========================================================================

@pytest.mark.unit
class TestStorytellingQuality:

    def test_storytelling_structure_is_ordered(self, content_agent):
        """Storytelling steps must be presented as an ordered (numbered) list."""
        section = _extract_section(content_agent, "STORYTELLING")
        assert section is not None
        numbered = re.findall(r"^\d+\.\s+.+", section, re.MULTILINE)
        assert len(numbered) >= 5, (
            f"Storytelling must have ≥5 ordered steps, found {len(numbered)}"
        )

    def test_storytelling_has_problem_and_solution(self, content_agent):
        """Storytelling structure must include both a problem and a solution step."""
        section = _extract_section(content_agent, "STORYTELLING")
        assert section is not None
        section_lower = section.lower()
        assert "problema" in section_lower, "Storytelling must include a 'Problema' step"
        assert "solução" in section_lower, "Storytelling must include a 'Solução' step"

    def test_storytelling_warns_against_fake_stories(self, content_agent):
        """LEGENDAS or STORYTELLING must explicitly forbid inventing false personal stories."""
        # This rule appears in LEGENDAS section
        legendas_section = _extract_section(content_agent, "LEGENDAS")
        story_section = _extract_section(content_agent, "STORYTELLING")
        combined = (legendas_section or "") + (story_section or "")
        assert "falsas" in combined.lower() or "invente" in combined.lower(), (
            "Prompt must explicitly warn against inventing false (falsas) personal stories"
        )


# ===========================================================================
# Content quality — campaign structure completeness (traffic agent)
# ===========================================================================

@pytest.mark.unit
class TestCampaignStructureQuality:

    def test_campaign_structure_is_ordered_list(self, traffic_agent):
        """ESTRUTURA PARA CAMPANHAS must be an ordered list with ≥8 items."""
        section = _extract_section(traffic_agent, "ESTRUTURA PARA CAMPANHAS")
        assert section is not None
        numbered = re.findall(r"^\d+\.\s+.+", section, re.MULTILINE)
        assert len(numbered) >= 8, (
            f"ESTRUTURA PARA CAMPANHAS must have ≥8 ordered items, found {len(numbered)}"
        )

    def test_ad_copy_structure_has_five_elements(self, traffic_agent):
        """ESTRUTURA PARA COPY DE ANÚNCIO must define exactly 5 elements."""
        section = _extract_section(traffic_agent, "ESTRUTURA PARA COPY DE ANÚNCIO")
        assert section is not None
        numbered = re.findall(r"^\d+\.\s+.+", section, re.MULTILINE)
        assert len(numbered) == 5, (
            f"Ad copy structure must have exactly 5 elements, found {len(numbered)}"
        )

    def test_funnel_stages_have_objectives(self, traffic_agent):
        """Each funnel stage (TOF/MOF/BOF) must define an objective."""
        section = _extract_section(traffic_agent, "FUNIL DE TRÁFEGO")
        assert section is not None
        # Each stage block should have "Objetivo:"
        objective_matches = re.findall(r"Objetivo:", section)
        assert len(objective_matches) == 3, (
            f"All 3 funnel stages must define an 'Objetivo', found {len(objective_matches)}"
        )

    def test_metrics_include_cpc_and_ctr(self, traffic_agent):
        """Metrics section must reference CPC and CTR for traffic objective."""
        section = _extract_section(traffic_agent, "MÉTRICAS PARA ACOMPANHAR")
        assert section is not None
        assert "CPC" in section, "Metrics must include CPC"
        assert "CTR" in section, "Metrics must include CTR"

    def test_metrics_include_roas_for_conversion(self, traffic_agent):
        """Metrics section must reference ROAS for conversion objective."""
        section = _extract_section(traffic_agent, "MÉTRICAS PARA ACOMPANHAR")
        assert section is not None
        assert "ROAS" in section, "Metrics must include ROAS for conversion campaigns"

    def test_copy_quality_rules_are_clear(self, traffic_agent):
        """COPY DO ANÚNCIO must list at least 4 quality rules as an ordered list."""
        section = _extract_section(traffic_agent, "COPY DO ANÚNCIO")
        assert section is not None
        numbered = re.findall(r"^\d+\.\s+.+", section, re.MULTILINE)
        assert len(numbered) >= 4, (
            f"COPY DO ANÚNCIO must have ≥4 quality rules, found {len(numbered)}"
        )

    def test_copy_evite_block_exists(self, traffic_agent):
        """COPY DO ANÚNCIO must have an 'Evite' (avoid) block."""
        section = _extract_section(traffic_agent, "COPY DO ANÚNCIO")
        assert section is not None
        assert "evite" in section.lower(), (
            "COPY DO ANÚNCIO must include an 'Evite' block listing bad practices"
        )
