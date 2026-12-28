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

/** Pagamento de uma parcela (tabela {@code pagamentos}, migration V2). */
@Entity
@Table(name = "pagamentos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pagamento {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "parcela_id", nullable = false)
  private Parcela parcela;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal valor;

  @Enumerated(EnumType.STRING)
  @Column(name = "forma_pagamento", nullable = false, length = 20)
  private FormaPagamento formaPagamento;

  @Column(name = "data_pagamento", nullable = false)
  private LocalDate data;

  /** Cabecalho {@code Idempotency-Key} do recebimento; nulo sem ele. */
  @Column(name = "chave_idempotencia", length = 36)
  private String chaveIdempotencia;

  @Column(name = "hash_conteudo", length = 64)
  private String hashConteudo;

  /** Status da parcela respondido no envio original, so quando ha chave. */
  @Enumerated(EnumType.STRING)
  @Column(name = "status_resposta", length = 10)
  private StatusParcela statusResposta;
}
