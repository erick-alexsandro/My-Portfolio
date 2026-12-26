begin;

-- Keep older clients compatible while the new UI uses handoff-only labels.
update public.portfolio_copy
set content = jsonb_set(
  content,
  '{mailtoHandoff}',
  case locale
    when 'en' then jsonb_build_object(
      'submitLabel', 'Open email app',
      'submittingLabel', 'Opening…',
      'openingMessage', 'Opening your email app…',
      'errorMessage', 'Could not open your email app. Please email me directly.'
    )
    when 'pt-br' then jsonb_build_object(
      'submitLabel', 'Abrir aplicativo de e-mail',
      'submittingLabel', 'Abrindo…',
      'openingMessage', 'Abrindo seu aplicativo de e-mail…',
      'errorMessage', 'Não foi possível abrir seu aplicativo de e-mail. Envie um e-mail diretamente.'
    )
  end
)
where section = 'contact' and locale in ('en', 'pt-br')
  and not (content ? 'mailtoHandoff');

commit;
