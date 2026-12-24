package br.com.mecanicasaojorge.api.dto;

import br.com.mecanicasaojorge.api.entity.Periodicidade;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/** Regra condicional de {@link GerarParcelasRequest}. */
public class DiaVencimentoPorPeriodicidadeValidator
    implements ConstraintValidator<DiaVencimentoPorPeriodicidade, GerarParcelasRequest> {

  @Override
  public boolean isValid(GerarParcelasRequest request, ConstraintValidatorContext contexto) {
    if (request == null || request.periodicidade() == null) {
      return true;
    }
    boolean mensal = request.periodicidade() == Periodicidade.MENSAL;
    if (mensal == (request.diaVencimento() != null)) {
      return true;
    }
    contexto.disableDefaultConstraintViolation();
    contexto
        .buildConstraintViolationWithTemplate(
            mensal ? ParcelasChaves.DIA_OBRIGATORIO : ParcelasChaves.DIA_PROIBIDO)
        .addPropertyNode("diaVencimento")
        .addConstraintViolation();
    return false;
  }
}
