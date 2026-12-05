package AppHoldsNoDatabaseConnection {
    private import Anima::*;
    private import Traceability::*;

    requirement appHoldsNoDatabaseConnection {
        doc /* An App shall hold no database connection. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "An App that connects to a database bypasses the boundary the gateway enforces."; }
        subject sys : System;
    }

    satisfy appHoldsNoDatabaseConnection by anima;

    verification def test_app_holds_no_database_connection {
        subject sys : System;
        objective { verify appHoldsNoDatabaseConnection; }
    }
}
