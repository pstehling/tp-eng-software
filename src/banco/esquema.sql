-- Esquema do banco do While(estuda) no Supabase (PostgreSQL) — decisão DA-07.
-- Como usar: painel do Supabase > SQL Editor > colar este arquivo > Run.
-- Depois, rodar dados-iniciais.sql (matérias, tópicos e questões).
-- O script pode ser executado de novo sem erro (usa "if not exists" e recria as políticas).
--
-- Segurança: o servidor acessa o banco com a chave pública (anon) e o JWT do usuário.
-- Por isso cada tabela tem Row Level Security (RLS): o próprio banco garante que cada
-- usuário só lê e altera o que é dele (RN-04) e que só ADMIN inclui questões (RN-02).

-- ---------------------------------------------------------------------------
-- Matérias, tópicos e questões (RF-06, RF-07, RF-08, RF-09)
-- ---------------------------------------------------------------------------
create table if not exists public.materias (
  id text primary key,
  nome text not null,
  descricao text not null default ''
);

create table if not exists public.topicos (
  id text primary key,
  materia_id text not null references public.materias(id) on delete cascade,
  nome text not null
);

create table if not exists public.questoes (
  id text primary key default gen_random_uuid()::text,
  materia_id text not null references public.materias(id),
  topico_id text references public.topicos(id),
  enunciado text not null check (length(trim(enunciado)) > 0),
  -- lista de alternativas no formato [{"id": "a", "texto": "..."}]
  alternativas jsonb not null check (jsonb_typeof(alternativas) = 'array' and jsonb_array_length(alternativas) >= 2),
  alternativa_correta text not null,
  explicacao text not null default '',
  dificuldade text not null check (dificuldade in ('FACIL', 'MEDIA', 'DIFICIL')),
  criada_em timestamptz not null default now()
);

-- RNF-03: os filtros do banco de questões usam estes índices
create index if not exists questoes_materia_idx on public.questoes (materia_id);
create index if not exists questoes_topico_idx on public.questoes (topico_id);
create index if not exists questoes_dificuldade_idx on public.questoes (dificuldade);

-- ---------------------------------------------------------------------------
-- Perfis (RF-05) — um por conta do Supabase Auth
-- ---------------------------------------------------------------------------
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  curso text,
  avatar_url text,
  papel text not null default 'ESTUDANTE' check (papel in ('ESTUDANTE', 'ADMIN'))
);

-- Cria o perfil automaticamente quando a conta é cadastrada (nome vem do cadastro)
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.perfis (id, nome)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- Contas criadas antes deste script também ganham perfil
insert into public.perfis (id, nome)
select id, coalesce(raw_user_meta_data->>'nome', split_part(email, '@', 1)) from auth.users
on conflict (id) do nothing;

-- Função auxiliar das políticas: o usuário logado é administrador? (RN-02)
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (select 1 from public.perfis where id = auth.uid() and papel = 'ADMIN');
$$;

-- ---------------------------------------------------------------------------
-- Respostas (RF-09 histórico, RF-04 progresso)
-- ---------------------------------------------------------------------------
create table if not exists public.respostas (
  id bigint generated always as identity primary key,
  usuario_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  questao_id text not null references public.questoes(id) on delete cascade,
  alternativa_id text not null,
  correta boolean not null,
  respondida_em timestamptz not null default now()
);

create index if not exists respostas_usuario_idx on public.respostas (usuario_id, respondida_em desc);

-- ---------------------------------------------------------------------------
-- Materiais próprios (RF-11, RNF-04, RN-04)
-- ---------------------------------------------------------------------------
create table if not exists public.itens_materiais (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pasta_id uuid references public.itens_materiais(id) on delete cascade,
  tipo text not null check (tipo in ('PASTA', 'ARQUIVO', 'ANOTACAO')),
  nome text not null check (length(trim(nome)) between 1 and 120),
  conteudo text,
  tipo_mime text check (tipo_mime is null or tipo_mime in ('application/pdf', 'image/png', 'image/jpeg', 'text/plain')),
  tamanho_bytes bigint check (tamanho_bytes is null or tamanho_bytes <= 52428800),
  caminho_arquivo text,
  criado_em timestamptz not null default now(),
  ultimo_acesso_em timestamptz
);

create index if not exists itens_materiais_dono_pasta_idx on public.itens_materiais (dono_id, pasta_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.materias enable row level security;
alter table public.topicos enable row level security;
alter table public.questoes enable row level security;
alter table public.perfis enable row level security;
alter table public.respostas enable row level security;
alter table public.itens_materiais enable row level security;

-- Matérias, tópicos e questões: qualquer usuário logado lê; só ADMIN inclui (RN-02)
drop policy if exists "logados leem materias" on public.materias;
create policy "logados leem materias" on public.materias for select to authenticated using (true);
drop policy if exists "logados leem topicos" on public.topicos;
create policy "logados leem topicos" on public.topicos for select to authenticated using (true);
drop policy if exists "logados leem questoes" on public.questoes;
create policy "logados leem questoes" on public.questoes for select to authenticated using (true);
drop policy if exists "admin inclui questoes" on public.questoes;
create policy "admin inclui questoes" on public.questoes for insert to authenticated with check (public.eh_admin());

-- Perfil: cada um lê e edita o seu; o papel não pode ser alterado pelo próprio usuário
drop policy if exists "dono le perfil" on public.perfis;
create policy "dono le perfil" on public.perfis for select to authenticated using (id = auth.uid());
drop policy if exists "dono cria perfil" on public.perfis;
create policy "dono cria perfil" on public.perfis for insert to authenticated
  with check (id = auth.uid() and papel = 'ESTUDANTE');
drop policy if exists "dono edita perfil" on public.perfis;
create policy "dono edita perfil" on public.perfis for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.perfis from authenticated;
grant update (nome, curso, avatar_url) on public.perfis to authenticated;

-- Respostas: cada um vê e grava só as suas
drop policy if exists "dono le respostas" on public.respostas;
create policy "dono le respostas" on public.respostas for select to authenticated using (usuario_id = auth.uid());
drop policy if exists "dono grava respostas" on public.respostas;
create policy "dono grava respostas" on public.respostas for insert to authenticated with check (usuario_id = auth.uid());

-- Materiais: tudo restrito ao dono (RN-04)
drop policy if exists "dono gerencia materiais" on public.itens_materiais;
create policy "dono gerencia materiais" on public.itens_materiais for all to authenticated
  using (dono_id = auth.uid()) with check (dono_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Storage: bucket privado para os arquivos (RNF-04: 50 MB e formatos permitidos)
-- Cada arquivo fica em <id do dono>/<id do item>; a política confere a primeira pasta.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('materiais', 'materiais', false, 52428800,
        array['application/pdf', 'image/png', 'image/jpeg', 'text/plain'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "dono le arquivos" on storage.objects;
create policy "dono le arquivos" on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "dono envia arquivos" on storage.objects;
create policy "dono envia arquivos" on storage.objects for insert to authenticated
  with check (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "dono apaga arquivos" on storage.objects;
create policy "dono apaga arquivos" on storage.objects for delete to authenticated
  using (bucket_id = 'materiais' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Para tornar alguém administrador (RF-08), rode trocando o e-mail:
--   update public.perfis set papel = 'ADMIN'
--   where id = (select id from auth.users where email = 'monitor@ufla.br');
-- ---------------------------------------------------------------------------
