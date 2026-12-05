package ValueObjectIsTypeWithValidation {
    private import Anima::*;
    private import Traceability::*;

    requirement valueObjectIsTypeWithValidation {
        doc /* A value object shall be a DOMAIN, an ENUM or a composite TYPE that holds its own validation. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Validation in the type applies to every table and every procedure that uses the value."; }
        subject sys : System;
    }

    satisfy valueObjectIsTypeWithValidation by anima;

    verification def test_value_object_is_type_with_validation {
        subject sys : System;
        objective { verify valueObjectIsTypeWithValidation; }
    }
}
