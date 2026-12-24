package br.com.mecanicasaojorge.api.dto;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.time.LocalDate;

/** Recusa datas depois do teto da coluna DATE, antes de chegarem ao banco. */
public class DataGravavelValidator implements ConstraintValidator<DataGravavel, LocalDate> {

  static final LocalDate DATA_MAXIMA = LocalDate.of(9999, 12, 31);

  @Override
  public boolean isValid(LocalDate data, ConstraintValidatorContext contexto) {
    return data == null || !data.isAfter(DATA_MAXIMA);
  }
}
