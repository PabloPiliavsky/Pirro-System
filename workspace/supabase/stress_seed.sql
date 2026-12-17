-- =============================================================================
-- PIRRO-SYSTEM — STRESS_SEED.SQL (CARGA MASIVA PARA QA DE RENDIMIENTO Y UI)
-- Anchored to REQ-STR-001 (Feature 014)
-- Uso: cargar sobre la base local Docker después de seed.sql.
-- Reversión limpia: npx supabase db reset (en workspace/)
-- =============================================================================

DO $$
DECLARE
  v_profesor_id INT := 1;
  v_gym_names TEXT[] := ARRAY[
    'SportClub Belgrano',
    'Fiter Recoleta',
    'Bigg CrossFit Palermo',
    'SmartFit Microcentro',
    'Tuluka Núñez',
    'Ateneo Fitness Devoto'
  ];
  v_grupos TEXT[] := ARRAY['Pecho', 'Espalda', 'Piernas', 'Hombros', 'Brazos', 'Core'];
  v_nombres TEXT[] := ARRAY[
    'Valentina', 'Santiago', 'Camila', 'Mateo', 'Sofía', 'Benjamín',
    'Martina', 'Bautista', 'Catalina', 'Joaquín', 'Julieta', 'Tomás',
    'Victoria', 'Lucas', 'Agustina', 'Nicolás', 'Florencia', 'Franco',
    'Milagros', 'Ignacio'
  ];
  v_apellidos TEXT[] := ARRAY[
    'Rodríguez', 'González', 'Martínez', 'López', 'García', 'Pérez',
    'Sánchez', 'Romero', 'Sosa', 'Torres', 'Álvarez', 'Ruiz',
    'Ramírez', 'Flores', 'Acosta', 'Benítez', 'Medina', 'Herrera',
    'Aguirre', 'Pereyra'
  ];
  v_lesiones TEXT[] := ARRAY[
    'Tendinitis leve en manguito rotador derecho. Evitar press tras nuca.',
    'Lumbalgia crónica controlada. Priorizar core anti-rotación.',
    'Esguince de tobillo izquierdo previo (6 meses).',
    'Condromalacia rotuliana grado I. Controlar flexión profunda.',
    'Epicondilitis lateral leve. Usar agarre neutro en tracciones.'
  ];
  v_i INT;
  v_j INT;
  v_k INT;
  v_s INT;
  v_gym_id INT;
  v_user_id INT;
  v_rutina_id INT;
  v_reg_id INT := 10000;
  v_activo BOOLEAN;
  v_lesion TEXT;
  v_fecha DATE;
  v_sessions_count INT;
  v_base_days_ago INT;
  v_ej_id INT;
BEGIN
  -- 1. GIMNASIOS ADICIONALES (6 nuevos -> 8 totales)
  FOR v_i IN 1..6 LOOP
    v_gym_id := 1000 + v_i;
    INSERT INTO public.gimnasios (id, id_profesor, nombre, direccion, horario_apertura, horario_cierre, estado)
    VALUES (
      v_gym_id,
      v_profesor_id,
      v_gym_names[v_i],
      'Av. Principal ' || (1200 + v_i * 350) || ', CABA',
      '06:30:00',
      '22:30:00',
      true
    )
    ON CONFLICT (id) DO NOTHING;

    -- Equipamiento variado por sede (3 a 5 equipos)
    FOR v_j IN 1..5 LOOP
      IF (v_i + v_j) % 4 <> 0 THEN
        INSERT INTO public.gimnasio_equipamiento (id, id_gimnasio, id_equipamiento, cantidad, observaciones, estado)
        VALUES (
          1000 + (v_i - 1) * 5 + v_j,
          v_gym_id,
          v_j,
          1 + (v_j % 3),
          'Equipamiento verificado en sede ' || v_gym_names[v_i],
          true
        )
        ON CONFLICT (id) DO NOTHING;
      END IF;
    END LOOP;
  END LOOP;

  -- 1b. GIMNASIOS DADOS DE BAJA (2 sedes inactivas para QA de estado)
  INSERT INTO public.gimnasios (id, id_profesor, nombre, direccion, horario_apertura, horario_cierre, estado)
  VALUES
    (1007, v_profesor_id, 'Club Atlético Almagro (Cerrado)', 'Av. Díaz Vélez 3890, CABA', '08:00:00', '21:00:00', false),
    (1008, v_profesor_id, 'Box Funcional Villa Crespo (Baja)', 'Av. Corrientes 5410, CABA', '07:00:00', '22:00:00', false)
  ON CONFLICT (id) DO NOTHING;

  -- 2. CATÁLOGO DE EJERCICIOS (74 nuevos -> 80 totales)
  FOR v_i IN 1..74 LOOP
    INSERT INTO public.ejercicios (
      id, id_profesor, nombre, grupo_muscular, requiere_equipamiento,
      id_equipamiento_requerido, indicaciones, url_video, estado
    )
    VALUES (
      1000 + v_i,
      v_profesor_id,
      v_grupos[1 + ((v_i - 1) % 6)] || ' — Ejercicio Técnico #' || LPAD(v_i::TEXT, 2, '0') ||
        CASE WHEN v_i % 5 = 0 THEN ' con Pausa Isométrica Prolongada' ELSE '' END,
      v_grupos[1 + ((v_i - 1) % 6)],
      (v_i % 6 <> 0),
      CASE WHEN v_i % 6 <> 0 THEN 1 + ((v_i - 1) % 5) ELSE NULL END,
      'Mantener control excéntrico de 2-3 segundos, respiración diafragmática y rango articular completo sin compensaciones.',
      CASE WHEN v_i % 3 = 0 THEN 'https://youtube.com/watch?v=stress' || v_i ELSE NULL END,
      true
    )
    ON CONFLICT (id) DO NOTHING;
  END LOOP;

  -- 3. ALUMNOS (58 nuevos -> 60 totales: 48 activos, 12 inactivos)
  FOR v_i IN 1..58 LOOP
    v_user_id := 1000 + v_i;
    v_activo := (v_i <= 46); -- 46 nuevos activos + 2 seed = 48 activos; 12 inactivos
    v_gym_id := CASE WHEN v_i % 8 < 2 THEN 1 + (v_i % 2) ELSE 1000 + (v_i % 6) + 1 END;
    v_lesion := CASE WHEN v_i <= 20 THEN v_lesiones[1 + ((v_i - 1) % 5)] ELSE '' END;

    INSERT INTO public.usuarios (id, auth_user_id, nombre_usuario, email, password_hash, estado, ultimo_acceso)
    VALUES (
      v_user_id,
      NULL,
      'alumno.stress.' || v_i,
      'alumno.stress.' || v_i || '@pirrosystem.local',
      NULL,
      v_activo,
      now() - ((v_i % 20) || ' days')::INTERVAL
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.personas (id, id_usuario, rol, nombre, apellido, fecha_nacimiento, telefono, url_foto, estado)
    VALUES (
      v_user_id,
      v_user_id,
      'alumno',
      v_nombres[1 + ((v_i - 1) % 20)],
      v_apellidos[1 + ((v_i * 3) % 20)] || CASE WHEN v_i > 40 THEN ' Jr.' ELSE '' END,
      DATE '1985-01-01' + ((v_i * 197) % 6000),
      '+54 9 11 ' || (4000 + v_i) || '-' || LPAD((1000 + v_i * 17)::TEXT, 4, '0'),
      NULL,
      v_activo
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.perfil_alumno (
      id_persona, id_profesor, id_gimnasio, altura_cm, peso_kg,
      salud_enfermedades, fecha_ingreso, cantidad_dias_rutina, comentario
    )
    VALUES (
      v_user_id,
      v_profesor_id,
      v_gym_id,
      158 + (v_i % 32),
      54 + (v_i % 42) + 0.5,
      v_lesion,
      CURRENT_DATE - (180 - (v_i % 90)),
      3 + (v_i % 3),
      'Plan de entrenamiento personalizado #' || v_i || ' — seguimiento progresivo.'
    )
    ON CONFLICT (id_persona) DO NOTHING;

    -- 4. RUTINAS SEMANALES (3 días por alumno = 174 rutinas nuevas -> ~177 totales)
    FOR v_j IN 1..3 LOOP
      v_rutina_id := 1000 + (v_i - 1) * 3 + v_j;
      INSERT INTO public.rutinas (id, id_alumno, id_profesor, numero_dia, nombre_rutina, activa)
      VALUES (
        v_rutina_id,
        v_user_id,
        v_profesor_id,
        v_j,
        'Día ' || v_j || ' — ' || CASE v_j
          WHEN 1 THEN 'Empuje y Tren Superior'
          WHEN 2 THEN 'Tren Inferior y Core'
          ELSE 'Tracción y Metabólico'
        END,
        true
      )
      ON CONFLICT (id) DO NOTHING;

      -- 5 ejercicios por rutina
      FOR v_k IN 1..5 LOOP
        v_ej_id := 1000 + 1 + (((v_i + v_j * 5 + v_k * 3) % 74));
        INSERT INTO public.rutina_ejercicios (
          id, id_rutina, id_ejercicio, orden, series_objetivo, repeticiones_objetivo, notas_profesor
        )
        VALUES (
          10000 + (v_i - 1) * 15 + (v_j - 1) * 5 + v_k,
          v_rutina_id,
          v_ej_id,
          v_k,
          3 + (v_k % 2),
          CASE WHEN v_k % 2 = 0 THEN '10-12' ELSE '8-10' END,
          'Mantener RIR 2 y técnica estable.'
        )
        ON CONFLICT (id) DO NOTHING;
      END LOOP;
    END LOOP;

    -- 5. HISTORIAL DE ENTRENAMIENTOS (~1.200 sesiones + ~12.000 series)
    -- Alumnos 1..5 activos: SIN sesiones (para alerta de adherencia "Sin sesiones")
    -- Alumnos 6..20 activos: última sesión hace 10..25 días (alerta >7 días)
    -- Alumnos 21..46 activos + inactivos: 24 sesiones en los últimos 6 meses
    IF v_i <= 5 THEN
      v_sessions_count := 0;
    ELSIF v_i <= 20 THEN
      v_sessions_count := 16;
      v_base_days_ago := 10 + (v_i - 5);
    ELSE
      v_sessions_count := 25;
      v_base_days_ago := (v_i % 5);
    END IF;

    FOR v_s IN 1..v_sessions_count LOOP
      v_reg_id := v_reg_id + 1;
      v_rutina_id := 1000 + (v_i - 1) * 3 + 1 + ((v_s - 1) % 3);
      v_fecha := CURRENT_DATE - (v_base_days_ago + (v_s - 1) * 5);

      INSERT INTO public.registros_rutina (id, client_submission_id, id_alumno, id_rutina, fecha_realizacion)
      VALUES (
        v_reg_id,
        gen_random_uuid(),
        v_user_id,
        v_rutina_id,
        v_fecha
      )
      ON CONFLICT (id) DO NOTHING;

      -- 10 series por sesión (5 ejercicios x 2 series) con IDs determinísticos (idempotente)
      FOR v_k IN 1..5 LOOP
        v_ej_id := 1000 + 1 + (((v_i + ((v_s - 1) % 3 + 1) * 5 + v_k * 3) % 74));
        INSERT INTO public.detalle_series (
          id, id_registro_rutina, id_ejercicio, numero_serie,
          repeticiones_objetivo, repeticiones_realizadas, peso_utilizado, comentario_alumno
        )
        VALUES
          ((v_reg_id * 10) + ((v_k - 1) * 2) + 1, v_reg_id, v_ej_id, 1, '8-10', 10, 25 + (v_k * 5) + ((v_sessions_count - v_s) * 0.5), NULL),
          ((v_reg_id * 10) + ((v_k - 1) * 2) + 2, v_reg_id, v_ej_id, 2, '8-10', 9, 27.5 + (v_k * 5) + ((v_sessions_count - v_s) * 0.5), NULL)
        ON CONFLICT (id) DO NOTHING;
      END LOOP;
    END LOOP;

    -- 6. MEDICIONES ANTROPOMÉTRICAS (5 por alumno = 290 nuevas -> 295 totales)
    FOR v_j IN 1..5 LOOP
      INSERT INTO public.mediciones_antropometricas (id, id_persona, fecha_medicion, peso_kg, altura_cm, notas)
      VALUES (
        1000 + (v_i - 1) * 5 + v_j,
        v_user_id,
        CURRENT_DATE - ((5 - v_j) * 30),
        ROUND((55 + (v_i % 40) + (5 - v_j) * 0.6)::NUMERIC, 2),
        158 + (v_i % 32),
        'Control antropométrico mensual #' || v_j
      )
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;

  -- 7. PLANTILLAS FAVORITAS (13 nuevas -> 15 totales)
  FOR v_i IN 1..13 LOOP
    INSERT INTO public.plantillas_rutina (id, id_profesor, nombre, descripcion, es_favorita)
    VALUES (
      1000 + v_i,
      v_profesor_id,
      'Plantilla Pro #' || LPAD(v_i::TEXT, 2, '0') || ' — ' || v_grupos[1 + ((v_i - 1) % 6)],
      'Bloque estructurado de sobrecarga progresiva para ' || v_grupos[1 + ((v_i - 1) % 6)] || '.',
      (v_i % 2 = 1)
    )
    ON CONFLICT (id) DO NOTHING;

    FOR v_k IN 1..5 LOOP
      INSERT INTO public.plantilla_ejercicios (
        id, id_plantilla, id_ejercicio, orden, series_objetivo, repeticiones_objetivo, notas_profesor
      )
      VALUES (
        1000 + (v_i - 1) * 5 + v_k,
        1000 + v_i,
        1000 + 1 + (((v_i * 4 + v_k) % 74)),
        v_k,
        4,
        '8-12',
        'Descanso 90s.'
      )
      ON CONFLICT (id) DO NOTHING;
    END LOOP;
  END LOOP;
END $$;

-- Reajustar secuencias de PostgreSQL
SELECT setval('public.usuarios_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.usuarios));
SELECT setval('public.personas_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.personas));
SELECT setval('public.gimnasios_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.gimnasios));
SELECT setval('public.equipamiento_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.equipamiento));
SELECT setval('public.gimnasio_equipamiento_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.gimnasio_equipamiento));
SELECT setval('public.ejercicios_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.ejercicios));
SELECT setval('public.rutinas_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.rutinas));
SELECT setval('public.rutina_ejercicios_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.rutina_ejercicios));
SELECT setval('public.registros_rutina_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.registros_rutina));
SELECT setval('public.detalle_series_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.detalle_series));
SELECT setval('public.mediciones_antropometricas_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.mediciones_antropometricas));
SELECT setval('public.plantillas_rutina_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.plantillas_rutina));
SELECT setval('public.plantilla_ejercicios_id_seq', (SELECT COALESCE(MAX(id), 1) FROM public.plantilla_ejercicios));
