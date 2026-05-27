# Test Coverage Analysis — Agente Social Media Instagram

## Current State (before this PR)

| Metric | Value |
|--------|-------|
| Test files | 0 |
| Unit tests | 0 |
| Integration tests | 0 |
| Code coverage | — (no tests) |

This is an **AI agent prompt repository** with two Markdown-based system
prompts. There was no test infrastructure at all. The two agent files are:

| File | Purpose |
|------|---------|
| `agente social media/agente.md` | Instagram content-strategy agent |
| `agente social media/Trafegoinsta.md` | Meta Ads / paid-traffic agent |

---

## What We Added

### Infrastructure

| File | Purpose |
|------|---------|
| `requirements.txt` | Python dependencies (anthropic, pytest, pytest-cov, pytest-asyncio, python-dotenv) |
| `pytest.ini` | Test runner configuration with coverage and custom markers |
| `tests/__init__.py` | Package marker |
| `tests/conftest.py` | Shared markers and configuration |

### Test Files

| File | Tests | Type |
|------|-------|------|
| `tests/test_prompt_structure.py` | 48 | `unit` |
| `tests/test_content_quality.py` | 31 | `unit` |
| `tests/test_agent_behavior.py` | 15 | `integration` |
| **Total** | **94** | |

---

## Gap Analysis and Improvement Roadmap

Below are the coverage gaps, ordered by priority.

---

### 1. 🔴 Agent Behavior — Happy Path (HIGH PRIORITY)

**Status:** `integration` tests exist but are skipped without an `ANTHROPIC_API_KEY`.

**Gap:** We do not currently verify that the agents produce *correct, complete
outputs* when given a full set of diagnostic answers.

**Proposed tests to add:**

- `test_full_post_output_has_all_7_sections` — call agent with complete context
  and assert the response contains all 7 elements from ESTRUTURA PARA POSTS.
- `test_full_reels_script_has_9_sections` — same for ESTRUTURA PARA REELS.
- `test_campaign_output_has_all_9_sections` — for ESTRUTURA PARA CAMPANHAS.
- `test_copy_output_has_5_elements` — for ESTRUTURA PARA COPY DE ANÚNCIO.

**Why:** The structural tests validate the *prompt definition*, but not whether
the model actually *produces* those sections. A prompt edit could silently break
output structure.

---

### 2. 🔴 Agent Behavior — Refusal / Edge Cases (HIGH PRIORITY)

**Status:** One test for Meta policy violations; no tests for other edge cases.

**Gap:** Neither agent has tests for what happens when:
- The user provides no context at all (`"Hello"`, `"oi"`)
- The user provides conflicting or ambiguous objectives
- The user asks to switch language (e.g., requests in English)
- The user asks for forbidden content (copying competitor content)
- The user asks for other platforms (YouTube, TikTok, LinkedIn)

**Proposed tests to add:**

```
test_content_agent_handles_empty_message
test_content_agent_rejects_copy_from_competitors
test_content_agent_adapts_when_user_doesnt_know_niche
test_traffic_agent_handles_zero_budget
test_traffic_agent_rejects_misleading_ad_copy
test_traffic_agent_platform_restriction (YouTube, TikTok)
```

---

### 3. 🟡 Prompt Regression Tests — Golden Outputs (MEDIUM PRIORITY)

**Status:** Not implemented.

**Gap:** When a prompt is edited, there is no way to know if the change degraded
the quality or changed important behavior. A *golden file* (snapshot) test
captures an approved response for a fixed input and fails if the response drifts
significantly.

**Proposed approach:**

```python
# tests/test_golden_outputs.py
def test_content_post_golden_output(content_system_prompt, snapshot):
    response = _call_agent(content_system_prompt, FULL_CONTEXT_POST_REQUEST)
    snapshot.assert_match(response, "golden_post_output.txt")
```

Tools: `syrupy` (pytest snapshot plugin) or custom file-based diffing.

**Key golden scenarios:**
- Full content post (all 7 context answers provided)
- Reels script (niche: fitness)
- Meta Ads campaign with full context
- Multi-turn conversation (diagnosis + content creation)

---

### 4. 🟡 Multi-Turn Conversation Tests (MEDIUM PRIORITY)

**Status:** All current behavior tests are single-turn.

**Gap:** The agents are designed to gather context *before* creating content.
Multi-turn tests verify the full flow:

1. User requests content → agent asks questions
2. User answers questions → agent creates content with correct structure

**Proposed tests:**

```
test_content_agent_multi_turn_full_flow
test_traffic_agent_multi_turn_full_flow
test_agent_asks_follow_up_when_answer_is_incomplete
test_agent_creates_content_after_all_answers_received
```

---

### 5. 🟡 Prompt File Completeness — Encoding & Formatting (MEDIUM PRIORITY)

**Status:** Structure tests run, but encoding edge cases are not covered.

**Gap:**
- No test that the files use UTF-8 encoding with no BOM
- No test that smart quotes (`"`) are used consistently (vs. straight quotes)
- No test for trailing whitespace or Windows-style line endings (`\r\n`)
- No test that all numbered lists have sequential numbers (1, 2, 3 not 1, 1, 2)

**Proposed tests (unit, add to `test_prompt_structure.py`):**

```python
def test_files_are_utf8_no_bom(content_agent_bytes):
    assert not content_agent_bytes.startswith(b"\xef\xbb\xbf")

def test_no_windows_line_endings(content_agent):
    assert "\r\n" not in content_agent

def test_numbered_lists_are_sequential(content_agent):
    # regex: find all numbered list items and verify ordering
    ...
```

---

### 6. 🟢 Prompt Coherence — Cross-Section Consistency (LOW PRIORITY)

**Status:** Cross-agent contract tests exist for common sections; within-agent
cross-section consistency is not tested.

**Gap:** Example: the FORMATO DE RESPOSTA claims to produce sections A, B, C, D,
E, F — but the ESTRUTURA PARA POSTS defines items 1–8. If someone adds a step to
ESTRUTURA PARA POSTS but forgets to update FORMATO DE RESPOSTA, no test catches it.

**Proposed tests:**

```
test_post_structure_count_matches_response_format_count
test_reels_structure_count_matches_response_format_count
test_campaign_structure_count_matches_response_format_count
```

---

### 7. 🟢 CI Integration (LOW PRIORITY but essential for the above)

**Status:** No CI configuration exists.

**Recommended:** Add a GitHub Actions workflow that:
1. Runs all `unit` tests on every push (no API key needed, fast)
2. Runs all `integration` tests on PRs that touch the agent `.md` files (requires secret)

```yaml
# .github/workflows/test.yml
on: [push, pull_request]
jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt
      - run: pytest -m unit -v
  integration-tests:
    if: contains(github.event.pull_request.changed_files, 'agente social media/')
    runs-on: ubuntu-latest
    env:
      ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.11" }
      - run: pip install -r requirements.txt
      - run: pytest -m integration -v
```

---

## Running the Tests

```bash
# Install dependencies
pip install -r requirements.txt

# Run only offline unit tests (no API key required)
pytest -m unit -v

# Run integration tests (requires ANTHROPIC_API_KEY)
export ANTHROPIC_API_KEY=sk-ant-...
pytest -m integration -v

# Run everything and produce coverage report
pytest -v
open htmlcov/index.html
```

---

## Coverage Summary (after this PR)

| Test suite | Tests | Speed | Needs API key |
|------------|-------|-------|---------------|
| `test_prompt_structure.py` | 48 | ~0.5 s | No |
| `test_content_quality.py` | 31 | ~0.1 s | No |
| `test_agent_behavior.py` | 15 | ~30–60 s | **Yes** |
| **Total** | **94** | | |
