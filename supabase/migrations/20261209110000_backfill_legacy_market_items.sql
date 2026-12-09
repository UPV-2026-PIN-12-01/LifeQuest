UPDATE public.tool_index
SET catalog_id = 'legacy-tool-' || id::text,
    icon = COALESCE(icon, CASE lower(tool_type::text)
      WHEN 'sword' THEN '⚔️'
      WHEN 'espada' THEN '⚔️'
      WHEN 'axe' THEN '🪓'
      WHEN 'hacha' THEN '🪓'
      WHEN 'wand' THEN '🪄'
      WHEN 'vara' THEN '🪄'
      WHEN 'staff' THEN '🪄'
      WHEN 'bastón' THEN '🪄'
      WHEN 'bow' THEN '🏹'
      WHEN 'arco' THEN '🏹'
      WHEN 'crossbow' THEN '🏹'
      WHEN 'ballesta' THEN '🏹'
      WHEN 'helmet' THEN '⛑️'
      WHEN 'casco' THEN '⛑️'
      WHEN 'body_armor' THEN '🛡️'
      WHEN 'armor' THEN '🛡️'
      WHEN 'armadura' THEN '🛡️'
      WHEN 'charm' THEN '🔮'
      WHEN 'amulet' THEN '🔮'
      WHEN 'anillo' THEN '💍'
      WHEN 'boots' THEN '🥾'
      WHEN 'botas' THEN '🥾'
      WHEN 'potion' THEN '🧪'
      WHEN 'poción' THEN '🧪'
      ELSE '⚔️'
    END),
    rarity = COALESCE(rarity, 'Common'),
    base_level = COALESCE(base_level, 1),
    base_upgrade_price = COALESCE(base_upgrade_price, 55),
    base_stats_buff = COALESCE(base_stats_buff, '{}'::jsonb)
WHERE catalog_id IS NULL
  AND name IS NOT NULL
  AND btrim(name) <> ''
  AND tool_type IS NOT NULL
  AND purchase_price IS NOT NULL;
