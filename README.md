# Palco e Ensaio

PWA para músicos: repertório com cifras, setlists, modo palco, ensaio com loop, afinador e sincronização da banda.

## 1. Backend (Supabase)
1. Crie um projeto em supabase.com.
2. Em SQL Editor, cole o conteúdo de `schema.sql` e clique em Run.
3. Em Authentication > Sign In / Providers > Email, desligue "Confirm email" (mais simples para a banda).
4. Em Project Settings > API, copie a URL do projeto e a chave anon/publishable para o `config.js`.
   Nunca use a chave service_role/secret no app.

## 2. Publicar no GitHub Pages
1. Envie os arquivos desta pasta para a raiz de um repositório.
2. Em Settings > Pages, publique a branch `main`.
3. No iPhone: abra no Safari > Compartilhar > Adicionar à Tela de Início.

## 3. Banda
Na aba Banda, cada um cria a conta. Uma pessoa cria a banda e manda o código; os outros entram com ele.

- Sincroniza: músicas, cifras, tom, BPM e setlists.
- Fica em cada aparelho: áudios, loops, capotraste, sustenido/bemol e velocidade da rolagem.
- Se duas pessoas editarem a mesma música ao mesmo tempo, vale a última enviada.
- Quem tem o código entra na banda. Compartilhe só com os integrantes.
