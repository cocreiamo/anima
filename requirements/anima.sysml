/* The structure the requirements of the product refer to.
 *
 * The form is the organization's (shared/requirements/requirements-model.md): a
 * requirement is identified by its name, one file each, grouped in a folder per
 * feature. Every requirement here is proposed and awaits the review of the founder.
 */
package Anima {

    enum def Trigger { enum commit; enum review; enum promotion; enum runtime; }
    metadata def FitnessFunction {
        :> annotatedElement : SysML::RequirementUsage;
        attribute trigger : Trigger [1];
    }

    part def System;

    part anima : System {
        doc /* The product: a database on PostgreSQL, one container image per release. */
    }

}
