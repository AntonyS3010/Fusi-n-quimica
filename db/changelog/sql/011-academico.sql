--liquibase formatted sql
--changeset arc:011-1 comment:Plan académico ordenado de cada docente
CREATE TABLE plan_academico (
  docente_id bigint PRIMARY KEY REFERENCES usuario(id),
  unidades jsonb NOT NULL CHECK (jsonb_typeof(unidades)='array'),
  actualizado_en timestamptz NOT NULL DEFAULT now()
);
--rollback DROP TABLE plan_academico;

--changeset arc:011-2 comment:Banco de prácticas versionadas
CREATE TABLE practica_docente (
  id uuid PRIMARY KEY,
  docente_id bigint NOT NULL REFERENCES usuario(id),
  definicion jsonb NOT NULL,
  version integer NOT NULL DEFAULT 1 CHECK(version>0),
  creada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_practica_docente ON practica_docente(docente_id);
--rollback DROP TABLE practica_docente;

--changeset arc:011-3 comment:Actividad publicada conserva copia inmutable
CREATE TABLE evaluacion_aula (
  id uuid PRIMARY KEY,
  practica_id uuid NOT NULL REFERENCES practica_docente(id),
  version integer NOT NULL CHECK(version>0),
  docente_id bigint NOT NULL REFERENCES usuario(id),
  aula_id integer NOT NULL REFERENCES aula(id),
  definicion jsonb NOT NULL,
  vence timestamptz,
  publicada timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ix_eval_aula ON evaluacion_aula(aula_id);
CREATE INDEX ix_eval_docente ON evaluacion_aula(docente_id);
--rollback DROP TABLE evaluacion_aula;

--changeset arc:011-4 comment:Intentos y evidencia académica; nota calculada en el servidor
CREATE TABLE entrega_academica (
  id uuid PRIMARY KEY,
  evaluacion_id uuid NOT NULL REFERENCES evaluacion_aula(id),
  estudiante_id bigint NOT NULL REFERENCES usuario(id),
  iniciado timestamptz NOT NULL DEFAULT now(),
  finalizado timestamptz,
  evidencia jsonb,
  resultado jsonb,
  CHECK ((finalizado IS NULL AND resultado IS NULL AND evidencia IS NULL) OR (finalizado IS NOT NULL AND resultado IS NOT NULL AND evidencia IS NOT NULL))
);
CREATE INDEX ix_entrega_evaluacion_estudiante ON entrega_academica(evaluacion_id,estudiante_id);
--rollback DROP TABLE entrega_academica;
