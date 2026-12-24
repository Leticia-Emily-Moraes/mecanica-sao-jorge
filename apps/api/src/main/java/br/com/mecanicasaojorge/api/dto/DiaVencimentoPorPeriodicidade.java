package br.com.mecanicasaojorge.api.dto;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Dia de vencimento obrigatorio em MENSAL e proibido em SEMANAL; o erro cai no campo. */
@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = DiaVencimentoPorPeriodicidadeValidator.class)
public @interface DiaVencimentoPorPeriodicidade {

  String message() default ParcelasChaves.DIA_OBRIGATORIO;

  Class<?>[] groups() default {};

  Class<? extends Payload>[] payload() default {};
}
