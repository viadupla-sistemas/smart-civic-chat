## Diagnóstico

Analisando o `src/routes/chat.tsx` e a gravação da sessão, identifiquei dois problemas que combinados explicam o comportamento "nada acontece":

1. **Validação muito rígida e silenciosa**
   - O formulário exige CPF com **11 dígitos numéricos**. Se o usuário digitar menos (ou usar um CPF de teste curto), a validação `cidadao.cpf.replace(/\D/g, "").length < 11` rejeita o envio.
   - Além disso, todos os campos têm `required` no HTML. Se algum estiver vazio, o navegador bloqueia o `submit` **antes** mesmo de chegar no nosso `iniciarConversa` — sem nenhum feedback visível além do balão nativo (que pode estar fora da viewport).
   - Quando o toast é disparado (`top-right`), na viewport atual de 705px ele aparece num canto que o usuário pode não notar.

2. **Sem máscara no CPF**
   - O placeholder mostra `000.000.000-00` mas o campo aceita qualquer coisa, então é fácil digitar pouco e achar que está válido.

3. **Para uma demonstração de MVP**, exigir CPF real válido é fricção desnecessária — o sistema é demo.

## Mudanças propostas

### `src/routes/chat.tsx`
- **Relaxar validação para o MVP**: aceitar CPF com **3+ caracteres** (ou aceitar qualquer valor não vazio), mantendo o campo obrigatório mas permitindo dados de teste como "123".
- **Mensagens de erro inline**: além do toast, mostrar um pequeno texto vermelho abaixo do botão quando a validação falhar, para que o usuário entenda imediatamente o motivo.
- **Adicionar máscara automática no CPF** (formata enquanto digita: `123.456.789-00`).
- **Mover o toast para `bottom-center`** (ou usar inline) para garantir visibilidade na viewport mobile/tablet.
- **Log de debug**: adicionar `console.log` no início de `iniciarConversa` para confirmar em logs que o handler é chamado, facilitando diagnósticos futuros.
- **Trocar `required` por validação JS apenas**, evitando o bloqueio nativo silencioso do navegador.

### `src/routes/__root.tsx`
- Mudar posição do `<Toaster>` para `bottom-center` (mais visível em qualquer viewport).

## Resultado esperado

- Usuário preenche nome + CPF (qualquer formato) + contato → clica "Começar atendimento" → vai direto para o chat com a IA.
- Se algum campo estiver vazio, recebe feedback **inline** imediato + toast visível.
- Não há mais bloqueio silencioso pelo navegador.

## Fora de escopo
- Não vou mexer no fluxo de IA (`chatTriagem`) nem no banco — só no formulário de identificação.