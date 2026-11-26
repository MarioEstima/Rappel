# Alarmes sonoros e notificações dos lembretes

Este guia descreve como ligar os campos atuais do Rappel a notificações locais no Android e iOS. Os lembretes já ficam guardados localmente; não é necessário um servidor nem notificações push para avisar a pessoa no horário escolhido.

## 1. Biblioteca e configuração

O projeto usa Expo SDK 58. Instalar a versão compatível com o SDK:

```sh
npx expo install expo-notifications
```

Adicionar o plugin `expo-notifications` ao `app.json`. Sons personalizados entram na opção `sounds` do plugin, apontando para arquivos locais, por exemplo `assets/sounds/reminder.wav`. Alterações no plugin exigem uma nova build nativa. As pastas `ios/` e `android/` são geradas pelo Expo e não devem ser editadas manualmente neste projeto.

Notificações locais agendadas funcionam no Expo Go; notificações push remotas não são necessárias para lembretes locais. Para notificações push no Android é necessária uma development build, mas isso fica fora desta implementação.

## 2. Permissões e canal Android

- Consultar a permissão atual antes de pedir uma nova.
- Pedir permissão quando a pessoa ativar um alarme ou guardar o primeiro lembrete com som, explicando por que o app precisa dela.
- No iOS, verificar `ios.status` da resposta, incluindo os estados autorizados e provisórios.
- No Android 13+, criar primeiro um canal de notificações e então pedir permissão. O sistema só mostra o pedido depois que existe um canal.
- Criar canais separados para som e silêncio se a opção de som do lembrete precisar variar. No Android 8+, o som é definido no canal e não pode ser alterado depois que o canal foi criado; usar um novo ID de canal para uma nova configuração de som.

Para o primeiro lançamento, usar o som padrão do sistema. Som personalizado pode ser configurado depois no canal Android e no conteúdo da notificação para iOS. A documentação do Expo exige registrar os arquivos personalizados no plugin e, no Android 8+, definir também o som do canal.

## 3. Quando agendar

Centralizar o agendamento num serviço, por exemplo `services/reminder-notifications.ts`, em vez de chamar `expo-notifications` diretamente nos componentes.

Mapeamento sugerido para o campo `reminder` do lembrete:

| Opção | Horário da notificação |
| --- | --- |
| `Nenhum` | Não agendar |
| `Na hora` | Data e hora de vencimento |
| `5 min antes` | Vencimento menos 5 minutos |
| `15 min antes` | Vencimento menos 15 minutos |
| `1 hora antes` | Vencimento menos 60 minutos |

Não agendar horários que já passaram. Se o campo `alarm` estiver desligado, enviar uma notificação sem som; a notificação visual ainda pode ser exibida.

Exemplo da operação central de agendamento:

```ts
import type { Reminder } from '@/types/reminder';
import * as Notifications from 'expo-notifications';

export async function scheduleReminderNotification(reminder: Reminder) {
  const offsets: Record<string, number> = {
    'Na hora': 0,
    '5 min antes': 5,
    '15 min antes': 15,
    '1 hora antes': 60,
  };
  const offsetMinutes = offsets[reminder.reminder ?? 'Na hora'];

  if (reminder.done || reminder.reminder === 'Nenhum' || offsetMinutes === undefined) {
    return null;
  }

  const fireAt = new Date(reminder.date.getTime() - offsetMinutes * 60_000);
  if (fireAt.getTime() <= Date.now()) return null;

  const channelId = reminder.alarm ? 'reminders-sound' : 'reminders-silent';
  return Notifications.scheduleNotificationAsync({
    content: {
      title: reminder.title,
      body: reminder.description || 'Está na hora do teu lembrete.',
      data: { reminderId: reminder.id },
      sound: reminder.alarm ? 'default' : false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireAt,
      channelId,
    },
  });
}
```

Este é um esboço: definir o tipo `Reminder` e validar a opção de alerta no serviço final. Criar os dois canais Android durante a inicialização, antes de pedir permissões. Guardar o ID retornado por `scheduleNotificationAsync` junto ao lembrete ou num registo local indexado por `reminder.id`.

## 4. Manter agendamentos sincronizados

- **Criar:** guardar o lembrete e agendar a notificação; persistir o ID agendado.
- **Editar data, hora, alerta, som ou repetição:** cancelar o ID anterior e agendar de novo.
- **Concluir ou apagar:** cancelar a notificação pendente.
- **Reabrir um lembrete concluído:** agendar novamente se o horário ainda estiver no futuro.
- **Iniciar o app:** comparar lembretes ativos com notificações agendadas; remover notificações órfãs e recriar as que estiverem em falta.
- **Falha ao persistir:** cancelar a notificação recém-criada para evitar um aviso sem lembrete correspondente.

Usar `cancelScheduledNotificationAsync(id)` para cancelar um aviso específico. Manter o ID do sistema separado do ID do lembrete: o primeiro pode mudar quando o aviso é reagendado.

## 5. Repetição

Os valores atuais (`Todos os dias`, `Todas as semanas`, `Todos os meses`) podem usar gatilhos repetidos de calendário. Para uma primeira versão mais previsível, também é possível agendar apenas a próxima ocorrência e calcular a seguinte quando a pessoa edita ou abre o app. Tratar meses com menos dias, mudança de fuso horário e notificações que já passaram.

Para lembretes que precisam tocar exatamente na hora no Android, há permissões especiais de alarmes exatos. A partir do Android 14, `SCHEDULE_EXACT_ALARM` é negada por padrão em novas instalações. `USE_EXACT_ALARM` não deve ser adicionada sem confirmar que o propósito principal do app se enquadra nas regras do Google Play. Sem a permissão, a entrega pode atrasar; alguns fabricantes também aplicam otimizações de bateria.

## 6. Som de notificação versus alarme contínuo

Uma notificação com `sound: 'default'` reproduz o som que o sistema permite para aquela notificação. Não equivale a um despertador que toca sem parar até a pessoa o desligar. Para a primeira versão, usar a notificação local normal.

Se o produto precisar de toque contínuo, tela de alarme ou execução prolongada em segundo plano, tratar isso como uma funcionalidade nativa separada: áudio em segundo plano tem requisitos próprios no Android e iOS, impacto na bateria e controles de interrupção. `expo-audio` serve para reproduzir áudio dentro do app, mas não substitui o agendamento da notificação do sistema.

## 7. Abrir o lembrete ao tocar na notificação

Incluir `reminderId` em `content.data`. No layout raiz, ouvir `addNotificationResponseReceivedListener` e consultar `getLastNotificationResponse()` na inicialização. Validar o ID e navegar com Expo Router para `/reminder/[id]`. Remover a inscrição do listener ao desmontar o layout.

## Referências do Expo SDK 58

- [Expo Notifications](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/)
- [Agendar e cancelar notificações](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#scheduling-notifications)
- [Sons personalizados](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#set-custom-notification-sounds)
- [Permissões e alarmes exatos no Android](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/#permissions)
- [Expo Audio](https://docs.expo.dev/versions/v58.0.0/sdk/audio/)
