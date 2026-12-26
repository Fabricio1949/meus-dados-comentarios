# Meus dados nos comentários

Preenche seu nome e e-mail automaticamente nas caixas de comentário de sites sem cadastro, que pedem esses dados toda vez. Você ativa site por site, ou liga o modo global para preencher em todos.

## Instalar

Com um gerenciador de userscripts instalado (Tampermonkey, por exemplo), abra o link e confirme:

**https://raw.githubusercontent.com/Fabricio1949/meus-dados-comentarios/main/meus-dados-comentarios.user.js**

Instalando por esse link, as atualizações chegam direto deste repositório.

## Como usar

1. Numa página com caixa de comentário, toque no botão **Meus dados** que aparece perto dela.
2. Preencha nome e e-mail, deixe marcado **"Preencher neste site"** e salve.
3. Nesse site, os campos já vêm preenchidos. Para mudar os dados ou apagar tudo, use o mesmo botão.

No menu também dá para ligar o **modo global** e escolher o idioma (português ou inglês).

## Privacidade

- Seus dados ficam salvos no seu navegador e nada é enviado para lugar nenhum. Se o navegador não tiver armazenamento protegido, o script avisa antes de salvar.
- Ele nunca preenche tela de login nem apaga o que você já digitou.
- O modo global vem desligado: com ele ligado, qualquer site com caixa de comentário pode ler seu nome e e-mail. Se for usar, prefira um e-mail só para comentários.

## Histórico de versões

- **1.3** — Modo global opcional, interface em português e inglês, e reconhecimento de mais tipos de formulário de comentário.
- **1.2** — Correções em formulários antigos e em páginas que mudam o tempo todo.
- **1.1** — Primeira versão publicada.
