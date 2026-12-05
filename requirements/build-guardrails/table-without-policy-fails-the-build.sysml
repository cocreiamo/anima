package TableWithoutPolicyFailsTheBuild {
    private import Anima::*;
    private import Traceability::*;

    requirement tableWithoutPolicyFailsTheBuild {
        doc /* The build shall fail when a table lacks a policy. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Row level security without a policy refuses everything or, in the owner's hands, allows everything."; }
        subject sys : System;
    }

    satisfy tableWithoutPolicyFailsTheBuild by anima;

    verification def test_table_without_policy_fails_the_build {
        subject sys : System;
        objective { verify tableWithoutPolicyFailsTheBuild; }
    }
}
