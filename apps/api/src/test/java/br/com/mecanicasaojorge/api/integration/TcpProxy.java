package br.com.mecanicasaojorge.api.integration;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Proxy TCP mínimo para testes: {@link #stop()} derruba o listener e as conexões abertas (banco
 * fora do ar, recusando conexão) e {@link #start()} volta a escutar na mesma porta.
 */
final class TcpProxy implements AutoCloseable {

  private final String destinoHost;
  private final int destinoPorta;
  private final int porta;
  private final List<Socket> abertos = new CopyOnWriteArrayList<>();
  private volatile ServerSocket servidor;

  TcpProxy(String destinoHost, int destinoPorta) throws IOException {
    this.destinoHost = destinoHost;
    this.destinoPorta = destinoPorta;
    try (ServerSocket livre = new ServerSocket(0)) {
      this.porta = livre.getLocalPort();
    }
    start();
  }

  int port() {
    return porta;
  }

  void start() throws IOException {
    ServerSocket novo = new ServerSocket();
    novo.setReuseAddress(true);
    novo.bind(new InetSocketAddress("127.0.0.1", porta));
    servidor = novo;
    Thread aceitador = new Thread(() -> aceitar(novo), "tcp-proxy-accept");
    aceitador.setDaemon(true);
    aceitador.start();
  }

  void stop() throws IOException {
    servidor.close();
    for (Socket socket : abertos) {
      socket.close();
    }
    abertos.clear();
  }

  @Override
  public void close() throws IOException {
    stop();
  }

  private void aceitar(ServerSocket escuta) {
    while (!escuta.isClosed()) {
      try {
        Socket cliente = escuta.accept();
        Socket destino = new Socket(destinoHost, destinoPorta);
        abertos.add(cliente);
        abertos.add(destino);
        copiar(cliente, destino);
        copiar(destino, cliente);
      } catch (IOException e) {
        return;
      }
    }
  }

  private void copiar(Socket origem, Socket destino) {
    Thread fio =
        new Thread(
            () -> {
              try (InputStream in = origem.getInputStream();
                  OutputStream out = destino.getOutputStream()) {
                in.transferTo(out);
              } catch (IOException e) {
                // conexão encerrada: esperado ao parar o proxy
              }
            },
            "tcp-proxy-pump");
    fio.setDaemon(true);
    fio.start();
  }
}
