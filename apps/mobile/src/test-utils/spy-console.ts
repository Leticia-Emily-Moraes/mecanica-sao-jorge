/** Cala o console e devolve tudo o que foi escrito nele, para checar vazamento no log. */
export function spyConsole(): () => string {
  const espias = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
    jest.spyOn(console, nivel).mockImplementation(() => undefined),
  );
  return () => {
    const escrito = JSON.stringify(espias.flatMap((espia) => espia.mock.calls));
    espias.forEach((espia) => espia.mockRestore());
    return escrito;
  };
}
