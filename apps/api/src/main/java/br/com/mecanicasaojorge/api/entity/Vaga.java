package br.com.mecanicasaojorge.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Vaga da garagem (tabela {@code vagas}). As 3 linhas nascem na migration: a aplicacao so altera a
 * ocupacao, sempre com veiculo e data juntos ({@code ck_vagas_ocupacao}).
 */
@Entity
@Table(name = "vagas")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Vaga {

  @Id private Long id;

  @Column(nullable = false, updatable = false)
  private int numero;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "veiculo_id")
  private Veiculo veiculo;

  /** Instante em UTC (ADR-039), vindo do {@code Clock}. */
  @Column(name = "ocupada_em")
  private Instant ocupadaEm;

  public Vaga(Long id, int numero) {
    this.id = id;
    this.numero = numero;
  }

  public void ocupar(Veiculo ocupante, Instant entrada) {
    this.veiculo = ocupante;
    this.ocupadaEm = entrada;
  }

  public void liberar() {
    this.veiculo = null;
    this.ocupadaEm = null;
  }
}
