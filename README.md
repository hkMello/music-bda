# MusicB

PWA para músicos: repertório com cifras, setlists, modo palco, ensaio com loop, afinador e sincronização da banda.

## 1. Backend (Supabase)
1. Crie um projeto em supabase.com.
2. Em SQL Editor, cole o conteúdo de `supabase/schema.sql` e clique em Run.
3. Em Authentication > Sign In / Providers > Email, desligue "Confirm email" (mais simples para a banda).

### Login com Google
1. No Google Cloud Console, configure a tela de consentimento e crie um "ID do cliente OAuth" do tipo Aplicativo da Web.
2. Em "URIs de redirecionamento autorizados", coloque https://SEU-PROJETO.supabase.co/auth/v1/callback
3. No Supabase, Authentication > Providers > Google: ative e cole o Client ID e o Client Secret.
4. Em Authentication > URL Configuration, ponha o endereço da Vercel em "Site URL" e em "Redirect URLs".

4. Em Project Settings > API, copie a URL do projeto e a chave anon/publishable para o `js/config.js`.
   Nunca use a chave service_role/secret no app.

## 2. Publicar na Vercel
1. Importe este repositório na Vercel (Framework Preset: Other, sem comando de build).
2. No iPhone: abra no Safari > Compartilhar > Adicionar à Tela de Início.

## 3. Banda
Na aba Banda, cada um cria a conta. Uma pessoa cria a banda e manda o código; os outros entram com ele.

- Sincroniza: músicas, cifras, tom, BPM e setlists.
- Fica em cada aparelho: áudios, loops, capotraste, sustenido/bemol e velocidade da rolagem.
- Se duas pessoas editarem a mesma música ao mesmo tempo, vale a última enviada.
- Quem tem o código entra na banda. Compartilhe só com os integrantes.

## Estrutura
```
index.html            telas
css/app.css           visual
js/core.js            biblioteca, música e editor
js/chords.js          reconhecimento e transposição de acordes
js/setlists.js        setlists
js/stage.js           modo palco
js/rehearsal.js       ensaio com áudio e loop
js/metronome.js       metrônomo
js/tuner.js           afinador
js/backup.js          backup e atalhos
js/mobile.js          barra flutuante e teclado
js/sync.js            banda, login e sincronização
js/config.js          endereço e chave publishable do Supabase
js/main.js            inicialização
supabase/schema.sql   banco e regras de segurança
sw.js                 funcionamento offline
```
Ao mudar arquivos, aumente o número do cache em `sw.js`.
