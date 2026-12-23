# Devit Farse — atualização do portfólio

## Onde editar o conteúdo
- **Serviços e preços:** `assets/js/data.js` (listas `services`, `extraServices` e `prices`).
- **Cursos e planos:** no mesmo arquivo, listas `courses` e `plans`.
- **Projetos e textos das seções:** `index-improved.html`.
- **Aparência:** `assets/css/style.css`, `assets/css/studio-upgrade.css` e `assets/css/accessibility-performance.css`.

## Fluxo simples de atualização
1. Abra o repositório no GitHub e crie uma branch para a mudança.
2. Edite apenas os arquivos necessários; para preços/serviços, normalmente basta `assets/js/data.js`.
3. Abra um Pull Request para `main`.
4. O GitHub Actions verifica a sintaxe do JavaScript e a estrutura da página.
5. Se as verificações passarem, revise e faça o merge. O fluxo publica automaticamente o conteúdo de `main` no GitHub Pages.

## Validação no computador
Instale Node.js e execute `npm run check` na pasta do projeto.

## Publicação
O deploy automático pressupõe que GitHub Pages esteja configurado em **Settings → Pages → Build and deployment → GitHub Actions**. A cópia de segurança `index-original-backup.html` não é usada pelo deploy nem deve ser alterada.
