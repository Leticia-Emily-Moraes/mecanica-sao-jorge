package br.com.mecanicasaojorge.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

/**
 * Movimentacao de estoque de uma peca (tabela {@code movimentacoes_estoque}, V2 e V13). Linha
 * imutavel (ADR-053): sem setters, colunas {@code updatable = false}; correcao e sempre uma linha
 * nova de AJUSTE.
 */
@Entity
@Immutable
@Table(name = "movimentacoes_estoque")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
public class MovimentacaoEstoque {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "peca_id", nullable = false, updatable = false)
  private Peca peca;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ordem_id", updatable = false)
  private OrdemServico ordem;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "usuario_id", nullable = false, updatable = false)
  private Usuario usuario;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 10, updatable = false)
  private TipoMovimentacao tipo;

  /** Variacao do saldo, com sinal conforme o tipo: ENTRADA positiva, SAIDA negativa. */
  @Column(nullable = false, updatable = false)
  private int quantidade;

  @Column(name = "quantidade_anterior", nullable = false, updatable = false)
  private int quantidadeAnterior;

  @Column(name = "quantidade_posterior", nullable = false, updatable = false)
  private int quantidadePosterior;

  /** Instante em UTC (ADR-039), vindo do {@code Clock}. */
  @Column(name = "data_movimento", nullable = false, updatable = false)
  private Instant dataMovimento;

  @Column(nullable = false, length = 255, updatable = false)
  private String motivo;

  @Override
  public String toString() {
    return "MovimentacaoEstoque[id=" + id + ", tipo=" + tipo + ", quantidade=" + quantidade + "]";
  }
}
