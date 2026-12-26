# Meus dados nos comentários

Userscript que preenche automaticamente o **nome** e o **e-mail** nas caixas de comentário de sites que possuem um sistema de comentários bem simplista, sem cadastro de usuário, e pedem nome e e-mail toda vez que você vai comentar.

## Instalar

Com um gerenciador de userscripts instalado (Tampermonkey, por exemplo), abra o link direto do script e confirme a instalação:

**https://raw.githubusercontent.com/Fabricio1949/meus-dados-comentarios/main/meus-dados-comentarios.user.js**

Instalando por esse link, o gerenciador passa a receber as atualizações novas direto deste repositório.

## Como usar

1. Abra uma página com caixa de comentário que peça nome e e-mail. Perto da caixa aparece o botão **👤 Meus dados**.
2. Toque no botão, preencha seu nome e e-mail, deixe marcado **"Preencher neste site"** e salve.
3. Pronto: nesse site, os campos já vêm preenchidos. Nos outros sites, nada acontece até você ativar um por um — é de propósito, pra não sair espalhando seu e-mail em site que você não quer.
4. Pra mudar os dados, desativar um site ou apagar tudo, use o mesmo botão ou o comando **"Editar meus dados"** no menu do gerenciador de scripts.

## Privacidade e segurança

- Os dados ficam salvos no cofre do gerenciador de scripts (GM storage), fora do alcance dos sites.
- Se o navegador/gerenciador não tiver esse cofre, o script usa o armazenamento do próprio site como reserva — nesse caso o site consegue ler os dados e é preciso preencher uma vez em cada site. O próprio script avisa quando isso acontece.
- Ele nunca preenche tela de login (se houver campo de senha por perto, ele não age) e nunca apaga o que você já digitou nos campos.
- Nenhum dado é enviado pra lugar nenhum: o preenchimento é 100% local, no seu navegador.

## Observações

- Funciona também em caixas de comentário que carregam depois da página (ex.: comentários via API do Blogger) e em sites feitos com React e parecidos.
- Se o site limpar os campos depois de enviar o comentário, ele preenche de novo quando você tocar na caixa.

## Histórico de versões

### 1.2

Correções:

- Formulários antigos que colocam a dica ("Nome:", "E-mail:") como valor do campo não eram preenchidos, porque o script entendia que o campo já estava preenchido e não mexia. Agora ele reconhece esse tipo de dica e substitui só a dica pelos seus dados, sem apagar texto de verdade.
- O script não mexe mais no campo que você está editando no momento.
- Em páginas que mudam sem parar (anúncios, carrosséis), a busca pela caixa de comentário podia nunca acontecer, porque cada mudança reiniciava a espera. Agora a busca roda no ritmo certo, com uma verificação periódica de reserva para campos que aparecem só por CSS ou são limpos por outro script da página.

### 1.1

- Primeira versão publicada.
