package br.com.mecanicasaojorge.api.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.test.context.TestPropertySource;

/** US-OS-20d com o log no nivel mais alto: nome e placa continuam fora (QA da F19). */
@ExtendWith(OutputCaptureExtension.class)
@TestPropertySource(properties = {"logging.level.root=DEBUG", "logging.level.org.hibernate=TRACE"})
class OrdemServicoItemLogVerbosoIT extends OrdemServicoItemSuporte {

  @Test
  void shouldKeepClientNameAndPlateOutOfLogsWhenLevelIsVerbose(CapturedOutput saida)
      throws Exception {
    long peca = peca("25.00", 10, true);
    incluirPeca(os, peca, 1).andExpect(status().isCreated());
    long itemPeca = ultimoId("ordens_servico_pecas");
    incluirServico(os, servico("80.00", true), 1).andExpect(status().isCreated());
    long itemServico = ultimoId("ordens_servico_servicos");
    detalhar(os).andExpect(status().isOk());
    descontar(os, "5").andExpect(status().isOk());
    descontar(os, "999").andExpect(status().isUnprocessableContent());
    removerServico(os, itemServico).andExpect(status().isNoContent());
    descontar(os, "0").andExpect(status().isOk());
    removerPeca(os, itemPeca).andExpect(status().isNoContent());

    assertThat(saida.getAll()).contains("DEBUG").doesNotContain(NOME_CLIENTE, PLACA);
  }
}
