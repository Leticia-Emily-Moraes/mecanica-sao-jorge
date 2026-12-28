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
import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Lancamento financeiro (tabela {@code financeiro}, migration V2). */
@Entity
@Table(name = "financeiro")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Financeiro {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 10)
  private TipoLancamento tipo;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "ordem_id")
  private OrdemServico ordem;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "pagamento_id")
  private Pagamento pagamento;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal valor;

  @Column(name = "data_movimento", nullable = false)
  private LocalDate dataMovimento;

  /** Texto livre, pode citar pessoa: nunca vai para log. Nulo no lancamento de pagamento. */
  @Column(length = 255)
  private String descricao;

  /** Cabecalho {@code Idempotency-Key} do lancamento manual; nulo sem ele. */
  @Column(name = "chave_idempotencia", length = 36)
  private String chaveIdempotencia;

  @Column(name = "hash_conteudo", length = 64)
  private String hashConteudo;
}
