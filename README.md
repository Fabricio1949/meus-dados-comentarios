# Meus dados nos comentários

Userscript que preenche automaticamente o **nome** e o **e-mail** nas caixas de comentário de sites que possuem um sistema de comentários bem simplista, sem cadastro de usuário, e pedem nome e e-mail toda vez que você vai comentar. Funciona só nos sites que você ativar, ou em todos se você ligar o modo global (opcional, com aviso de confirmação).

## Instalar

Com um gerenciador de userscripts instalado (Tampermonkey, por exemplo), abra o link direto do script e confirme a instalação:

**https://raw.githubusercontent.com/Fabricio1949/meus-dados-comentarios/main/meus-dados-comentarios.user.js**

Instalando por esse link, o gerenciador passa a receber as atualizações novas direto deste repositório.

## Como usar

1. Abra uma página com caixa de comentário que peça nome e e-mail. Perto da caixa aparece o botão **👤 Meus dados**.
2. Toque no botão, preencha seu nome e e-mail, deixe marcado **"Preencher neste site"** e salve.
3. Pronto: nesse site, os campos já vêm preenchidos. Nos outros sites, nada acontece até você ativar um por um — é de propósito, pra não sair espalhando seu e-mail em site que você não quer.
4. Pra mudar os dados, desativar um site ou apagar tudo, use o mesmo botão ou o comando **"Editar meus dados"** no menu do gerenciador de scripts.
5. Opcional: no mesmo menu dá pra ligar o **modo global** (preenche em todos os sites, depois de confirmar o aviso) e escolher o idioma da interface (automático, português ou inglês).

## Privacidade e segurança

- Os dados ficam salvos no cofre do gerenciador de scripts (GM storage), fora do alcance dos sites.
- Se o navegador/gerenciador não tiver esse cofre, o script usa o armazenamento do próprio site como reserva — nesse caso o site consegue ler os dados e é preciso preencher uma vez em cada site. O script mostra um aviso e pede confirmação antes de salvar assim.
- O modo global é opcional e vem desligado: com ele ligado, qualquer site com formulário de comentário pode ler seu nome e e-mail mesmo sem você enviar. Ele só funciona com o cofre do gerenciador, fora de quadros (iframes) e nunca preenche campo escondido. Recomenda-se um e-mail só para comentários.
- Ele nunca preenche tela de login (se houver campo de senha por perto, ele não age) e nunca apaga o que você já digitou nos campos.
- Nenhum dado é enviado pra lugar nenhum: o preenchimento é 100% local, no seu navegador.

## Observações

- Funciona também em caixas de comentário que carregam depois da página (ex.: comentários via API do Blogger) e em sites feitos com React e parecidos.
- Se o site limpar os campos depois de enviar o comentário, ele preenche de novo quando você tocar na caixa.

## Histórico de versões

### 1.3

Novidades e correções:

- **Modo global opcional**: preencher em todos os sites, sem ativar um por um. Vem desligado, pede confirmação com aviso de risco, só funciona com o armazenamento protegido do gerenciador, fora de quadros (iframes) e nunca preenche campo escondido nesse modo.
- **Interface em português e inglês**: o idioma é escolhido automaticamente pelo navegador e pode ser trocado no menu (Auto/PT/EN). Nome e descrição do script também ganharam versão em inglês, e ele ganhou um ícone.
- **Formulário padrão do WordPress** agora é reconhecido mesmo quando os campos de nome e e-mail começam escondidos.
- **Formulários que pedem só o nome**, sem e-mail, também são preenchidos.
- **Aviso de confirmação** quando o navegador não tem armazenamento separado e os dados teriam que ficar salvos no próprio site.
- Menu redesenhado em tema escuro, isolado dos estilos da página e com rolagem em telas pequenas; o botão ganhou ícone próprio no lugar do emoji.
- "Apagar dados" agora também desliga o modo global.

### 1.2

Correções:

- Formulários antigos que colocam a dica ("Nome:", "E-mail:") como valor do campo não eram preenchidos, porque o script entendia que o campo já estava preenchido e não mexia. Agora ele reconhece esse tipo de dica e substitui só a dica pelos seus dados, sem apagar texto de verdade.
- O script não mexe mais no campo que você está editando no momento.
- Em páginas que mudam sem parar (anúncios, carrosséis), a busca pela caixa de comentário podia nunca acontecer, porque cada mudança reiniciava a espera. Agora a busca roda no ritmo certo, com uma verificação periódica de reserva para campos que aparecem só por CSS ou são limpos por outro script da página.

### 1.1

- Primeira versão publicada.
