package br.com.mecanicasaojorge.api.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Data que cabe numa coluna DATE do MySQL, ou seja, ate 9999-12-31. {@code null} e valido: a
 * obrigatoriedade e do {@code @NotNull}.
 */
@Documented
@Constraint(validatedBy = DataGravavelValidator.class)
@Target({ElementType.FIELD, ElementType.METHOD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface DataGravavel {

  String message();

  Class<?>[] groups() default {};

  Class<? extends Payload>[] payload() default {};
}
