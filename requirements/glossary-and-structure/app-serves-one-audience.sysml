package AppServesOneAudience {
    private import Anima::*;
    private import Traceability::*;

    requirement appServesOneAudience {
        doc /* An App shall serve exactly one audience. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'functional'; rationale = "An App is what a user uses, built for one kind of user."; }
        subject sys : System;
    }

    satisfy appServesOneAudience by anima;

    verification def test_app_serves_one_audience {
        subject sys : System;
        objective { verify appServesOneAudience; }
    }
}
