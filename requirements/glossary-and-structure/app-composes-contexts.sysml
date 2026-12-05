package AppComposesContexts {
    private import Anima::*;
    private import Traceability::*;

    requirement appComposesContexts {
        doc /* An App shall compose one or more contexts. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'functional'; rationale = "A context is one part of the data an App needs, and an App needs more than one."; }
        subject sys : System;
    }

    satisfy appComposesContexts by anima;

    verification def test_app_composes_contexts {
        subject sys : System;
        objective { verify appComposesContexts; }
    }
}
