-- =============================================================================
-- PIRRO-SYSTEM — MIGRACIÓN 007: HARDENING RLS, AUTORIZACIÓN RPC, E ÍNDICES
-- Corrige hallazgos críticos de seguridad, aislamiento multi-profesor,
-- atomicidad de mutaciones y rendimiento de consultas.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. ELIMINAR POLÍTICAS TEMPORALES DE DEMO ANÓNIMA (STAGE 001)
-- Estas políticas USING (true) anulaban el RLS de SELECT en todas las tablas.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS perfil_alumno_dev_anon_read ON public.perfil_alumno;
DROP POLICY IF EXISTS personas_dev_anon_read ON public.personas;
DROP POLICY IF EXISTS usuarios_dev_anon_read ON public.usuarios;
DROP POLICY IF EXISTS gimnasios_dev_anon_read ON public.gimnasios;
DROP POLICY IF EXISTS equipamiento_dev_anon_read ON public.equipamiento;
DROP POLICY IF EXISTS gimnasio_equip_dev_anon_read ON public.gimnasio_equipamiento;
DROP POLICY IF EXISTS ejercicios_dev_anon_read ON public.ejercicios;
DROP POLICY IF EXISTS rutinas_dev_anon_read ON public.rutinas;
DROP POLICY IF EXISTS rutina_ejercicios_dev_anon_read ON public.rutina_ejercicios;
DROP POLICY IF EXISTS registros_rutina_dev_anon_read ON public.registros_rutina;
DROP POLICY IF EXISTS detalle_series_dev_anon_read ON public.detalle_series;

-- -----------------------------------------------------------------------------
-- 2. LIMPIAR CONTRASEÑAS EN TEXTO PLANO EN public.usuarios Y REVOCAR LECTURA
-- Supabase Auth gestiona hashes criptográficos en auth.users.
-- -----------------------------------------------------------------------------
UPDATE public.usuarios SET password_hash = NULL WHERE password_hash IS NOT NULL;
REVOKE SELECT (password_hash) ON public.usuarios FROM PUBLIC, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. ENDURECER PERMISOS DE FUNCIONES SECURITY DEFINER
-- -----------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.get_my_persona_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_persona_id() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.get_my_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.sync_perfil_alumno_from_mediciones() FROM PUBLIC, anon;

-- -----------------------------------------------------------------------------
-- 4. RECREAR POLÍTICAS RLS CON `TO authenticated`, SIN SOLAPAMIENTO `FOR ALL`
--    Y CON AISLAMIENTO POR PROFESOR (id_profesor = get_my_persona_id())
-- -----------------------------------------------------------------------------

-- usuarios
DROP POLICY IF EXISTS usuarios_select_policy ON public.usuarios;
DROP POLICY IF EXISTS usuarios_profesor_write_policy ON public.usuarios;

CREATE POLICY usuarios_select_policy ON public.usuarios
  FOR SELECT TO authenticated
  USING (
    auth_user_id = (SELECT auth.uid())
    OR (
      (SELECT public.get_my_role()) = 'profesor'
      AND EXISTS (
        SELECT 1
        FROM public.personas p
        JOIN public.perfil_alumno pa ON pa.id_persona = p.id
        WHERE p.id_usuario = usuarios.id
          AND pa.id_profesor = (SELECT public.get_my_persona_id())
      )
    )
    OR (
      -- Permitir al alumno leer únicamente los datos públicos del usuario de su profesor
      EXISTS (
        SELECT 1
        FROM public.personas p_prof
        JOIN public.perfil_alumno pa ON pa.id_profesor = p_prof.id
        WHERE p_prof.id_usuario = usuarios.id
          AND pa.id_persona = (SELECT public.get_my_persona_id())
      )
    )
  );

CREATE POLICY usuarios_profesor_insert_policy ON public.usuarios
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.get_my_role()) = 'profesor');

CREATE POLICY usuarios_profesor_update_policy ON public.usuarios
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND (
      auth_user_id = (SELECT auth.uid())
      OR EXISTS (
        SELECT 1
        FROM public.personas p
        JOIN public.perfil_alumno pa ON pa.id_persona = p.id
        WHERE p.id_usuario = usuarios.id
          AND pa.id_profesor = (SELECT public.get_my_persona_id())
      )
    )
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND (
      auth_user_id = (SELECT auth.uid())
      OR EXISTS (
        SELECT 1
        FROM public.personas p
        JOIN public.perfil_alumno pa ON pa.id_persona = p.id
        WHERE p.id_usuario = usuarios.id
          AND pa.id_profesor = (SELECT public.get_my_persona_id())
      )
    )
  );

CREATE POLICY usuarios_profesor_delete_policy ON public.usuarios
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1
      FROM public.personas p
      JOIN public.perfil_alumno pa ON pa.id_persona = p.id
      WHERE p.id_usuario = usuarios.id
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- personas
DROP POLICY IF EXISTS personas_select_policy ON public.personas;
DROP POLICY IF EXISTS personas_profesor_write_policy ON public.personas;

CREATE POLICY personas_select_policy ON public.personas
  FOR SELECT TO authenticated
  USING (
    id = (SELECT public.get_my_persona_id())
    OR (
      (SELECT public.get_my_role()) = 'profesor'
      AND EXISTS (
        SELECT 1 FROM public.perfil_alumno pa
        WHERE pa.id_persona = personas.id
          AND pa.id_profesor = (SELECT public.get_my_persona_id())
      )
    )
    OR (
      -- El alumno puede leer la ficha de su propio profesor
      EXISTS (
        SELECT 1 FROM public.perfil_alumno pa
        WHERE pa.id_profesor = personas.id
          AND pa.id_persona = (SELECT public.get_my_persona_id())
      )
    )
  );

CREATE POLICY personas_profesor_insert_policy ON public.personas
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND rol = 'alumno'
  );

CREATE POLICY personas_profesor_update_policy ON public.personas
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND (
      id = (SELECT public.get_my_persona_id())
      OR EXISTS (
        SELECT 1 FROM public.perfil_alumno pa
        WHERE pa.id_persona = personas.id
          AND pa.id_profesor = (SELECT public.get_my_persona_id())
      )
    )
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND (
      (id = (SELECT public.get_my_persona_id()) AND rol = 'profesor')
      OR (
        rol = 'alumno'
        AND EXISTS (
          SELECT 1 FROM public.perfil_alumno pa
          WHERE pa.id_persona = personas.id
            AND pa.id_profesor = (SELECT public.get_my_persona_id())
        )
      )
    )
  );

CREATE POLICY personas_profesor_delete_policy ON public.personas
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = personas.id
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- perfil_alumno
DROP POLICY IF EXISTS perfil_alumno_select_policy ON public.perfil_alumno;
DROP POLICY IF EXISTS perfil_alumno_profesor_write_policy ON public.perfil_alumno;

CREATE POLICY perfil_alumno_select_policy ON public.perfil_alumno
  FOR SELECT TO authenticated
  USING (
    id_profesor = (SELECT public.get_my_persona_id())
    OR id_persona = (SELECT public.get_my_persona_id())
  );

CREATE POLICY perfil_alumno_profesor_insert_policy ON public.perfil_alumno
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
    AND EXISTS (
      SELECT 1 FROM public.personas p
      WHERE p.id = perfil_alumno.id_persona
        AND p.rol = 'alumno'
    )
  );

CREATE POLICY perfil_alumno_profesor_update_policy ON public.perfil_alumno
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

CREATE POLICY perfil_alumno_profesor_delete_policy ON public.perfil_alumno
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

-- gimnasios
DROP POLICY IF EXISTS gimnasios_select_policy ON public.gimnasios;
DROP POLICY IF EXISTS gimnasios_profesor_write_policy ON public.gimnasios;

CREATE POLICY gimnasios_select_policy ON public.gimnasios
  FOR SELECT TO authenticated
  USING ((SELECT public.get_my_persona_id()) IS NOT NULL);

CREATE POLICY gimnasios_profesor_insert_policy ON public.gimnasios
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

CREATE POLICY gimnasios_profesor_update_policy ON public.gimnasios
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

CREATE POLICY gimnasios_profesor_delete_policy ON public.gimnasios
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

-- equipamiento
DROP POLICY IF EXISTS equipamiento_select_policy ON public.equipamiento;
DROP POLICY IF EXISTS equipamiento_profesor_write_policy ON public.equipamiento;

CREATE POLICY equipamiento_select_policy ON public.equipamiento
  FOR SELECT TO authenticated
  USING ((SELECT public.get_my_persona_id()) IS NOT NULL);

CREATE POLICY equipamiento_profesor_insert_policy ON public.equipamiento
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.get_my_role()) = 'profesor');

CREATE POLICY equipamiento_profesor_update_policy ON public.equipamiento
  FOR UPDATE TO authenticated
  USING ((SELECT public.get_my_role()) = 'profesor')
  WITH CHECK ((SELECT public.get_my_role()) = 'profesor');

CREATE POLICY equipamiento_profesor_delete_policy ON public.equipamiento
  FOR DELETE TO authenticated
  USING ((SELECT public.get_my_role()) = 'profesor');

-- gimnasio_equipamiento
DROP POLICY IF EXISTS gimnasio_equipamiento_select_policy ON public.gimnasio_equipamiento;
DROP POLICY IF EXISTS gimnasio_equipamiento_profesor_write_policy ON public.gimnasio_equipamiento;

CREATE POLICY gimnasio_equipamiento_select_policy ON public.gimnasio_equipamiento
  FOR SELECT TO authenticated
  USING ((SELECT public.get_my_persona_id()) IS NOT NULL);

CREATE POLICY gimnasio_equipamiento_profesor_insert_policy ON public.gimnasio_equipamiento
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gimnasios g
      WHERE g.id = gimnasio_equipamiento.id_gimnasio
        AND g.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY gimnasio_equipamiento_profesor_update_policy ON public.gimnasio_equipamiento
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.gimnasios g
      WHERE g.id = gimnasio_equipamiento.id_gimnasio
        AND g.id_profesor = (SELECT public.get_my_persona_id())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.gimnasios g
      WHERE g.id = gimnasio_equipamiento.id_gimnasio
        AND g.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY gimnasio_equipamiento_profesor_delete_policy ON public.gimnasio_equipamiento
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.gimnasios g
      WHERE g.id = gimnasio_equipamiento.id_gimnasio
        AND g.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- ejercicios
DROP POLICY IF EXISTS ejercicios_select_policy ON public.ejercicios;
DROP POLICY IF EXISTS ejercicios_profesor_write_policy ON public.ejercicios;

CREATE POLICY ejercicios_select_policy ON public.ejercicios
  FOR SELECT TO authenticated
  USING ((SELECT public.get_my_persona_id()) IS NOT NULL);

CREATE POLICY ejercicios_profesor_insert_policy ON public.ejercicios
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

CREATE POLICY ejercicios_profesor_update_policy ON public.ejercicios
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

CREATE POLICY ejercicios_profesor_delete_policy ON public.ejercicios
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND id_profesor = (SELECT public.get_my_persona_id())
  );

-- rutinas
DROP POLICY IF EXISTS rutinas_select_policy ON public.rutinas;
DROP POLICY IF EXISTS rutinas_profesor_write_policy ON public.rutinas;

CREATE POLICY rutinas_select_policy ON public.rutinas
  FOR SELECT TO authenticated
  USING (
    id_profesor = (SELECT public.get_my_persona_id())
    OR id_alumno = (SELECT public.get_my_persona_id())
  );

CREATE POLICY rutinas_profesor_insert_policy ON public.rutinas
  FOR INSERT TO authenticated
  WITH CHECK (id_profesor = (SELECT public.get_my_persona_id()));

CREATE POLICY rutinas_profesor_update_policy ON public.rutinas
  FOR UPDATE TO authenticated
  USING (id_profesor = (SELECT public.get_my_persona_id()))
  WITH CHECK (id_profesor = (SELECT public.get_my_persona_id()));

CREATE POLICY rutinas_profesor_delete_policy ON public.rutinas
  FOR DELETE TO authenticated
  USING (id_profesor = (SELECT public.get_my_persona_id()));

-- rutina_ejercicios
DROP POLICY IF EXISTS rutina_ejercicios_select_policy ON public.rutina_ejercicios;
DROP POLICY IF EXISTS rutina_ejercicios_profesor_write_policy ON public.rutina_ejercicios;

CREATE POLICY rutina_ejercicios_select_policy ON public.rutina_ejercicios
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.rutinas r
      WHERE r.id = rutina_ejercicios.id_rutina
        AND (r.id_profesor = (SELECT public.get_my_persona_id()) OR r.id_alumno = (SELECT public.get_my_persona_id()))
    )
  );

CREATE POLICY rutina_ejercicios_profesor_insert_policy ON public.rutina_ejercicios
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.rutinas r
      WHERE r.id = rutina_ejercicios.id_rutina
        AND r.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY rutina_ejercicios_profesor_update_policy ON public.rutina_ejercicios
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.rutinas r
      WHERE r.id = rutina_ejercicios.id_rutina
        AND r.id_profesor = (SELECT public.get_my_persona_id())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.rutinas r
      WHERE r.id = rutina_ejercicios.id_rutina
        AND r.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY rutina_ejercicios_profesor_delete_policy ON public.rutina_ejercicios
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.rutinas r
      WHERE r.id = rutina_ejercicios.id_rutina
        AND r.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- registros_rutina
DROP POLICY IF EXISTS registros_rutina_select_policy ON public.registros_rutina;
DROP POLICY IF EXISTS registros_rutina_insert_policy ON public.registros_rutina;

CREATE POLICY registros_rutina_select_policy ON public.registros_rutina
  FOR SELECT TO authenticated
  USING (
    id_alumno = (SELECT public.get_my_persona_id())
    OR EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = registros_rutina.id_alumno
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY registros_rutina_insert_policy ON public.registros_rutina
  FOR INSERT TO authenticated
  WITH CHECK (
    id_alumno = (SELECT public.get_my_persona_id())
    OR EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = registros_rutina.id_alumno
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- detalle_series
DROP POLICY IF EXISTS detalle_series_select_policy ON public.detalle_series;
DROP POLICY IF EXISTS detalle_series_insert_policy ON public.detalle_series;

CREATE POLICY detalle_series_select_policy ON public.detalle_series
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.registros_rutina rr
      WHERE rr.id = detalle_series.id_registro_rutina
        AND (
          rr.id_alumno = (SELECT public.get_my_persona_id())
          OR EXISTS (
            SELECT 1 FROM public.perfil_alumno pa
            WHERE pa.id_persona = rr.id_alumno
              AND pa.id_profesor = (SELECT public.get_my_persona_id())
          )
        )
    )
  );

CREATE POLICY detalle_series_insert_policy ON public.detalle_series
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.registros_rutina rr
      WHERE rr.id = detalle_series.id_registro_rutina
        AND (
          rr.id_alumno = (SELECT public.get_my_persona_id())
          OR EXISTS (
            SELECT 1 FROM public.perfil_alumno pa
            WHERE pa.id_persona = rr.id_alumno
              AND pa.id_profesor = (SELECT public.get_my_persona_id())
          )
        )
    )
  );

-- mediciones_antropometricas (idempotente sobre políticas creadas en migración 006)
DROP POLICY IF EXISTS mediciones_antropometricas_select_policy ON public.mediciones_antropometricas;
DROP POLICY IF EXISTS mediciones_antropometricas_profesor_write_policy ON public.mediciones_antropometricas;
DROP POLICY IF EXISTS mediciones_antropometricas_profesor_insert_policy ON public.mediciones_antropometricas;
DROP POLICY IF EXISTS mediciones_antropometricas_profesor_update_policy ON public.mediciones_antropometricas;
DROP POLICY IF EXISTS mediciones_antropometricas_profesor_delete_policy ON public.mediciones_antropometricas;

CREATE POLICY mediciones_antropometricas_select_policy ON public.mediciones_antropometricas
  FOR SELECT TO authenticated
  USING (
    id_persona = (SELECT public.get_my_persona_id())
    OR EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = mediciones_antropometricas.id_persona
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY mediciones_antropometricas_profesor_insert_policy ON public.mediciones_antropometricas
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = mediciones_antropometricas.id_persona
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY mediciones_antropometricas_profesor_update_policy ON public.mediciones_antropometricas
  FOR UPDATE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = mediciones_antropometricas.id_persona
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  )
  WITH CHECK (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = mediciones_antropometricas.id_persona
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

CREATE POLICY mediciones_antropometricas_profesor_delete_policy ON public.mediciones_antropometricas
  FOR DELETE TO authenticated
  USING (
    (SELECT public.get_my_role()) = 'profesor'
    AND EXISTS (
      SELECT 1 FROM public.perfil_alumno pa
      WHERE pa.id_persona = mediciones_antropometricas.id_persona
        AND pa.id_profesor = (SELECT public.get_my_persona_id())
    )
  );

-- -----------------------------------------------------------------------------
-- 5. HARDENING DE RPC guardar_entrenamiento_batch (AUTORIZACIÓN + PROPIEDAD)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guardar_entrenamiento_batch(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_my_persona_id BIGINT;
  v_my_role VARCHAR(20);
  v_id_registro BIGINT;
  v_client_sub_id UUID;
  v_id_alumno BIGINT;
  v_id_rutina BIGINT;
  v_fecha DATE;
  v_series jsonb;
  v_serie jsonb;
BEGIN
  -- 1. Validación de sesión y rol (imprescindible en SECURITY DEFINER)
  v_my_persona_id := public.get_my_persona_id();
  v_my_role := public.get_my_role();

  IF v_my_persona_id IS NULL THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'UNAUTHORIZED_TRAINING_BATCH',
        'message', 'Debes iniciar sesión con una cuenta activa para guardar entrenamientos.'
      )
    );
  END IF;

  -- 2. Validación defensiva del payload
  IF payload IS NULL
     OR (payload->>'clientSubmissionId') IS NULL
     OR (payload->>'idAlumno') IS NULL
     OR (payload->>'idRutina') IS NULL
     OR payload->'series' IS NULL
     OR jsonb_typeof(payload->'series') <> 'array'
     OR jsonb_array_length(payload->'series') = 0
  THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'INVALID_BATCH_PAYLOAD',
        'message', 'El payload debe incluir clientSubmissionId, idAlumno, idRutina y al menos una serie.'
      )
    );
  END IF;

  v_client_sub_id := (payload->>'clientSubmissionId')::UUID;
  v_id_alumno := (payload->>'idAlumno')::BIGINT;
  v_id_rutina := (payload->>'idRutina')::BIGINT;
  v_fecha := COALESCE((payload->>'fechaRealizacion')::DATE, CURRENT_DATE);
  v_series := payload->'series';

  -- 3. Verificar autorización sobre el alumno destino
  IF v_my_role = 'alumno' AND v_id_alumno <> v_my_persona_id THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'UNAUTHORIZED_TRAINING_BATCH',
        'message', 'No puedes registrar entrenamientos para otro alumno.'
      )
    );
  END IF;

  IF v_my_role = 'profesor' AND NOT EXISTS (
    SELECT 1 FROM public.perfil_alumno
    WHERE id_persona = v_id_alumno AND id_profesor = v_my_persona_id
  ) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'UNAUTHORIZED_TRAINING_BATCH',
        'message', 'El alumno no pertenece a tu cartera.'
      )
    );
  END IF;

  -- 4. Verificar que la rutina pertenezca al alumno
  IF NOT EXISTS (
    SELECT 1 FROM public.rutinas
    WHERE id = v_id_rutina AND id_alumno = v_id_alumno
  ) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'INVALID_ROUTINE_OWNERSHIP',
        'message', 'La rutina indicada no pertenece al alumno.'
      )
    );
  END IF;

  -- 5. Verificación de Idempotencia por client_submission_id
  SELECT id INTO v_id_registro
  FROM public.registros_rutina
  WHERE client_submission_id = v_client_sub_id;

  IF v_id_registro IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', true,
      'idRegistro', v_id_registro,
      'idempotent', true
    );
  END IF;

  -- 6. Insertar cabecera de sesión
  INSERT INTO public.registros_rutina (
    client_submission_id,
    id_alumno,
    id_rutina,
    fecha_realizacion
  ) VALUES (
    v_client_sub_id,
    v_id_alumno,
    v_id_rutina,
    v_fecha
  )
  RETURNING id INTO v_id_registro;

  -- 7. Insertar todas las series en bloque dentro de la misma transacción ACID
  FOR v_serie IN SELECT * FROM jsonb_array_elements(v_series)
  LOOP
    INSERT INTO public.detalle_series (
      id_registro_rutina,
      id_ejercicio,
      numero_serie,
      repeticiones_objetivo,
      repeticiones_realizadas,
      peso_utilizado,
      comentario_alumno
    ) VALUES (
      v_id_registro,
      (v_serie->>'idEjercicio')::BIGINT,
      (v_serie->>'numeroSerie')::SMALLINT,
      COALESCE(v_serie->>'repeticionesObjetivo', '10'),
      (v_serie->>'repeticionesRealizadas')::SMALLINT,
      (v_serie->>'pesoUtilizado')::NUMERIC(6,2),
      NULLIF(TRIM(COALESCE(v_serie->>'comentarioAlumno', '')), '')
    );
  END LOOP;

  RETURN jsonb_build_object(
    'ok', true,
    'idRegistro', v_id_registro,
    'idempotent', false
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guardar_entrenamiento_batch(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.guardar_entrenamiento_batch(jsonb) TO authenticated;

-- -----------------------------------------------------------------------------
-- 6. HARDENING DE alta_alumno_profesor (SIN GUARDAR CONTRASEÑAS EN TEXTO PLANO)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.alta_alumno_profesor(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id_profesor BIGINT;
  v_rol VARCHAR(20);
  v_nombre TEXT;
  v_apellido TEXT;
  v_nombre_usuario TEXT;
  v_email TEXT;
  v_telefono TEXT;
  v_fecha_nacimiento DATE;
  v_url_foto TEXT;
  v_id_gimnasio BIGINT;
  v_altura_cm NUMERIC(5,2);
  v_peso_kg NUMERIC(5,2);
  v_salud_enfermedades TEXT;
  v_fecha_ingreso DATE;
  v_dias_rutina SMALLINT;
  v_mostrar_imc BOOLEAN;
  v_comentario TEXT;
  v_id_usuario BIGINT;
  v_id_persona BIGINT;
BEGIN
  v_id_profesor := public.get_my_persona_id();
  v_rol := public.get_my_role();

  IF v_id_profesor IS NULL OR v_rol <> 'profesor' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'UNAUTHORIZED_PROFESOR_ONLY',
        'message', 'Solo un profesor autenticado y activo puede registrar alumnos.'
      )
    );
  END IF;

  v_nombre := trim(COALESCE(payload->>'nombre', ''));
  v_apellido := trim(COALESCE(payload->>'apellido', ''));
  v_nombre_usuario := trim(COALESCE(payload->>'nombre_usuario', ''));
  v_email := lower(trim(COALESCE(payload->>'email', '')));
  v_telefono := NULLIF(trim(COALESCE(payload->>'telefono', '')), '');
  v_url_foto := NULLIF(trim(COALESCE(payload->>'url_foto', '')), '');
  v_salud_enfermedades := NULLIF(trim(COALESCE(payload->>'salud_enfermedades', '')), '');
  v_comentario := NULLIF(trim(COALESCE(payload->>'comentario', '')), '');
  v_mostrar_imc := COALESCE((payload->>'mostrar_imc')::BOOLEAN, false);

  v_fecha_nacimiento := NULLIF(trim(COALESCE(payload->>'fecha_nacimiento', '')), '')::DATE;
  v_fecha_ingreso := COALESCE(NULLIF(trim(COALESCE(payload->>'fecha_ingreso', '')), '')::DATE, CURRENT_DATE);
  v_id_gimnasio := NULLIF(trim(COALESCE(payload->>'id_gimnasio', '')), '')::BIGINT;
  v_altura_cm := NULLIF(trim(COALESCE(payload->>'altura_cm', '')), '')::NUMERIC;
  v_peso_kg := NULLIF(trim(COALESCE(payload->>'peso_kg', '')), '')::NUMERIC;
  v_dias_rutina := COALESCE((payload->>'cantidad_dias_rutina')::SMALLINT, 3::SMALLINT);

  IF v_nombre = '' OR v_apellido = '' OR v_nombre_usuario = '' OR v_email = '' THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'INVALID_ALUMNO_DATA',
        'message', 'Los campos nombre, apellido, nombre_usuario y email son obligatorios.'
      )
    );
  END IF;

  IF v_dias_rutina < 1 OR v_dias_rutina > 7 THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'INVALID_ALUMNO_DATA',
        'message', 'La cantidad de días de rutina debe estar entre 1 y 7.'
      )
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.usuarios WHERE lower(email) = v_email) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'DUPLICATE_USER_CREDENTIALS',
        'message', 'El correo electrónico ya se encuentra registrado.'
      )
    );
  END IF;

  IF EXISTS (SELECT 1 FROM public.usuarios WHERE lower(nombre_usuario) = lower(v_nombre_usuario)) THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', jsonb_build_object(
        'code', 'DUPLICATE_USER_CREDENTIALS',
        'message', 'El nombre de usuario ya se encuentra registrado.'
      )
    );
  END IF;

  -- Nunca almacenar contraseñas en texto plano en public.usuarios
  INSERT INTO public.usuarios (
    nombre_usuario,
    email,
    password_hash,
    estado
  ) VALUES (
    v_nombre_usuario,
    v_email,
    NULL,
    true
  )
  RETURNING id INTO v_id_usuario;

  INSERT INTO public.personas (
    id_usuario,
    rol,
    nombre,
    apellido,
    fecha_nacimiento,
    telefono,
    url_foto,
    estado
  ) VALUES (
    v_id_usuario,
    'alumno',
    v_nombre,
    v_apellido,
    v_fecha_nacimiento,
    v_telefono,
    v_url_foto,
    true
  )
  RETURNING id INTO v_id_persona;

  INSERT INTO public.perfil_alumno (
    id_persona,
    id_profesor,
    id_gimnasio,
    altura_cm,
    peso_kg,
    salud_enfermedades,
    fecha_ingreso,
    cantidad_dias_rutina,
    mostrar_imc,
    comentario
  ) VALUES (
    v_id_persona,
    v_id_profesor,
    v_id_gimnasio,
    v_altura_cm,
    v_peso_kg,
    v_salud_enfermedades,
    v_fecha_ingreso,
    v_dias_rutina,
    v_mostrar_imc,
    v_comentario
  );

  RETURN jsonb_build_object(
    'ok', true,
    'id_persona', v_id_persona,
    'id_usuario', v_id_usuario
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.alta_alumno_profesor(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.alta_alumno_profesor(jsonb) TO authenticated;

-- -----------------------------------------------------------------------------
-- 7. RPCs ATÓMICAS PARA GIMNASIOS Y RUTINAS (EVITA DELETE+INSERT NO ATÓMICOS
--    Y DERIVA id_profesor EN EL SERVIDOR SIN HARDCODEAR id_profesor = 1)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guardar_gimnasio_completo(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id_profesor BIGINT;
  v_rol VARCHAR(20);
  v_id BIGINT;
  v_nombre TEXT;
  v_direccion TEXT;
  v_apertura TIME;
  v_cierre TIME;
  v_estado BOOLEAN;
  v_eq_id BIGINT;
BEGIN
  v_id_profesor := public.get_my_persona_id();
  v_rol := public.get_my_role();

  IF v_id_profesor IS NULL OR v_rol <> 'profesor' THEN
    RAISE EXCEPTION 'Solo un profesor autenticado puede gestionar gimnasios.' USING ERRCODE = '42501';
  END IF;

  v_id := NULLIF(trim(COALESCE(payload->>'id', '')), '')::BIGINT;
  v_nombre := trim(COALESCE(payload->>'nombre', ''));
  v_direccion := NULLIF(trim(COALESCE(payload->>'direccion', '')), '');
  v_apertura := NULLIF(trim(COALESCE(payload->>'horario_apertura', '')), '')::TIME;
  v_cierre := NULLIF(trim(COALESCE(payload->>'horario_cierre', '')), '')::TIME;
  v_estado := COALESCE((payload->>'estado')::BOOLEAN, true);

  IF v_id IS NOT NULL THEN
    UPDATE public.gimnasios
    SET nombre = v_nombre,
        direccion = v_direccion,
        horario_apertura = v_apertura,
        horario_cierre = v_cierre,
        estado = CASE WHEN payload ? 'estado' THEN v_estado ELSE estado END
    WHERE id = v_id AND id_profesor = v_id_profesor;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Gimnasio no encontrado o sin permisos.' USING ERRCODE = '42501';
    END IF;
  ELSE
    INSERT INTO public.gimnasios (id_profesor, nombre, direccion, horario_apertura, horario_cierre, estado)
    VALUES (v_id_profesor, v_nombre, v_direccion, v_apertura, v_cierre, true)
    RETURNING id INTO v_id;
  END IF;

  IF payload ? 'equipamientoIds' AND jsonb_typeof(payload->'equipamientoIds') = 'array' THEN
    DELETE FROM public.gimnasio_equipamiento WHERE id_gimnasio = v_id;

    FOR v_eq_id IN SELECT (value)::BIGINT FROM jsonb_array_elements_text(payload->'equipamientoIds')
    LOOP
      INSERT INTO public.gimnasio_equipamiento (id_gimnasio, id_equipamiento, cantidad, estado)
      VALUES (v_id, v_eq_id, 1, true)
      ON CONFLICT (id_gimnasio, id_equipamiento) DO NOTHING;
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'id', v_id,
    'nombre', v_nombre,
    'direccion', v_direccion,
    'horario_apertura', v_apertura,
    'horario_cierre', v_cierre,
    'estado', v_estado
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guardar_gimnasio_completo(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.guardar_gimnasio_completo(jsonb) TO authenticated;

CREATE OR REPLACE FUNCTION public.guardar_rutina_completa(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id_profesor BIGINT;
  v_rol VARCHAR(20);
  v_id_alumno BIGINT;
  v_numero_dia SMALLINT;
  v_nombre_rutina TEXT;
  v_rutina_id BIGINT;
  v_ej jsonb;
  v_orden SMALLINT := 0;
BEGIN
  v_id_profesor := public.get_my_persona_id();
  v_rol := public.get_my_role();

  IF v_id_profesor IS NULL OR v_rol <> 'profesor' THEN
    RAISE EXCEPTION 'Solo un profesor autenticado puede gestionar rutinas.' USING ERRCODE = '42501';
  END IF;

  v_id_alumno := (payload->>'id_alumno')::BIGINT;
  v_numero_dia := (payload->>'numero_dia')::SMALLINT;
  v_nombre_rutina := trim(COALESCE(payload->>'nombre_rutina', ''));

  IF NOT EXISTS (
    SELECT 1 FROM public.perfil_alumno
    WHERE id_persona = v_id_alumno AND id_profesor = v_id_profesor
  ) THEN
    RAISE EXCEPTION 'El alumno no pertenece a tu cartera.' USING ERRCODE = '42501';
  END IF;

  SELECT id INTO v_rutina_id
  FROM public.rutinas
  WHERE id_alumno = v_id_alumno
    AND numero_dia = v_numero_dia
    AND id_profesor = v_id_profesor
  ORDER BY activa DESC, id DESC
  LIMIT 1;

  IF v_rutina_id IS NOT NULL THEN
    UPDATE public.rutinas
    SET nombre_rutina = v_nombre_rutina,
        activa = true
    WHERE id = v_rutina_id AND id_profesor = v_id_profesor;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'No tienes permisos para modificar esta rutina.' USING ERRCODE = '42501';
    END IF;
  ELSE
    INSERT INTO public.rutinas (id_alumno, id_profesor, numero_dia, nombre_rutina, activa)
    VALUES (v_id_alumno, v_id_profesor, v_numero_dia, v_nombre_rutina, true)
    RETURNING id INTO v_rutina_id;
  END IF;

  DELETE FROM public.rutina_ejercicios WHERE id_rutina = v_rutina_id;

  IF payload ? 'ejercicios' AND jsonb_typeof(payload->'ejercicios') = 'array' THEN
    FOR v_ej IN SELECT * FROM jsonb_array_elements(payload->'ejercicios')
    LOOP
      v_orden := v_orden + 1;
      INSERT INTO public.rutina_ejercicios (
        id_rutina,
        id_ejercicio,
        orden,
        series_objetivo,
        repeticiones_objetivo,
        notas_profesor
      ) VALUES (
        v_rutina_id,
        (v_ej->>'id_ejercicio')::BIGINT,
        v_orden,
        COALESCE((v_ej->>'series_objetivo')::SMALLINT, 3),
        COALESCE(NULLIF(trim(v_ej->>'repeticiones_objetivo'), ''), '10-12'),
        NULLIF(trim(COALESCE(v_ej->>'notas_profesor', '')), '')
      );
    END LOOP;
  END IF;

  RETURN jsonb_build_object(
    'id', v_rutina_id,
    'id_alumno', v_id_alumno,
    'numero_dia', v_numero_dia
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.guardar_rutina_completa(jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.guardar_rutina_completa(jsonb) TO authenticated;

-- -----------------------------------------------------------------------------
-- 8. ÍNDICES COMPUESTOS Y FUNCIONALES PARA PATRONES DE CONSULTA REALES
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_registros_rutina_alumno_fecha
  ON public.registros_rutina (id_alumno, fecha_realizacion DESC, id DESC);

-- Reconciliar posibles rutinas activas duplicadas priorizando la del profesor actual del alumno
WITH ranked AS (
  SELECT
    r.id,
    ROW_NUMBER() OVER (
      PARTITION BY r.id_alumno, r.numero_dia
      ORDER BY (r.id_profesor = pa.id_profesor) DESC, r.id DESC
    ) AS rn
  FROM public.rutinas r
  JOIN public.perfil_alumno pa ON pa.id_persona = r.id_alumno
  WHERE r.activa = true
)
UPDATE public.rutinas
SET activa = false
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);

CREATE UNIQUE INDEX IF NOT EXISTS uq_rutinas_alumno_dia_activa
  ON public.rutinas (id_alumno, numero_dia)
  WHERE activa = true;

CREATE INDEX IF NOT EXISTS idx_usuarios_email_lower
  ON public.usuarios (lower(email));

CREATE INDEX IF NOT EXISTS idx_usuarios_nombre_usuario_lower
  ON public.usuarios (lower(nombre_usuario));
