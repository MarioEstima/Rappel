import React from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import * as ImagePicker from "expo-image-picker";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Colors } from "@/constants/theme";
import { useReminders } from "@/hooks/use-reminders";
import { Reminder, ReminderAttachment } from "@/types/reminder";
import { formatDate, formatTime } from "@/utils/date";
import { persistLocalFile } from "@/storage/local-files";

type SheetMode =
  | "status"
  | "date"
  | "priority"
  | "reminder"
  | "repeat"
  | "category"
  | "tags"
  | "attachments"
  | "delete";
const weekdays = ["S", "T", "Q", "Q", "S", "S", "D"];
const dateOptions = [
  "Nenhum",
  "Na hora",
  "5 min antes",
  "15 min antes",
  "1 hora antes",
];
const repeatOptions = [
  "Nunca",
  "Todos os dias",
  "Todas as semanas",
  "Todos os meses",
  "Todos os anos",
];
const categories = ["Pessoal", "Casa", "Trabalho", "Saúde"];
const tagOptions = ["Importante", "Compras", "Trabalho", "Casa", "Saúde"];
const priorities: Reminder["priority"][] = ["Normal", "Importante", "Urgente"];

function Calendar({
  value,
  onChange,
}: {
  value: Date;
  onChange: (date: Date) => void;
}) {
  const [month, setMonth] = React.useState(
    () => new Date(value.getFullYear(), value.getMonth(), 1),
  );
  const offset = (month.getDay() + 6) % 7;
  const daysCount = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysCount }, (_, index) => index + 1),
  ];
  const changeMonth = (amount: number) =>
    setMonth(
      (current) =>
        new Date(current.getFullYear(), current.getMonth() + amount, 1),
    );
  const monthLabel = new Intl.DateTimeFormat("pt-PT", {
    month: "long",
    year: "numeric",
  }).format(month);

  return (
    <View>
      <View className="mb-5 flex-row items-center justify-between">
        <Pressable
          accessibilityLabel="Mês anterior"
          onPress={() => changeMonth(-1)}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface-elevated"
        >
          <Icon name="chevron-left" color={Colors.text} />
        </Pressable>
        <Text className="text-base font-bold capitalize">{monthLabel}</Text>
        <Pressable
          accessibilityLabel="Mês seguinte"
          onPress={() => changeMonth(1)}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface-elevated"
        >
          <Icon name="chevron-right" color={Colors.text} />
        </Pressable>
      </View>
      <View className="mb-2 flex-row">
        {weekdays.map((day, index) => (
          <Text
            key={`${day}-${index}`}
            className="flex-1 text-center text-xs text-text-muted"
          >
            {day}
          </Text>
        ))}
      </View>
      <View className="flex-row flex-wrap">
        {cells.map((day, index) => {
          if (day === null)
            return (
              <View key={`blank-${index}`} className="mb-1 h-11 w-[14.285%]" />
            );
          const selected =
            day === value.getDate() &&
            month.getMonth() === value.getMonth() &&
            month.getFullYear() === value.getFullYear();
          return (
            <Pressable
              key={day}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() =>
                onChange(
                  new Date(
                    month.getFullYear(),
                    month.getMonth(),
                    day,
                    value.getHours(),
                    value.getMinutes(),
                  ),
                )
              }
              className={`mb-1 h-11 w-[14.285%] items-center justify-center rounded-full ${selected ? "bg-secondary" : ""}`}
            >
              <Text
                className={`text-sm ${selected ? "font-bold text-white" : "text-text"}`}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ChoiceRow({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className="flex-row items-center justify-between border-b border-surface-elevated py-4"
    >
      <Text className="text-base">{title}</Text>
      <Icon
        name={selected ? "radio-button-checked" : "radio-button-unchecked"}
        size={20}
        color={selected ? Colors.secondary : Colors.neutral}
      />
    </Pressable>
  );
}

function DetailRow({
  icon,
  title,
  value,
  onPress,
  tint,
  editable,
  last = false,
}: {
  icon: string;
  title: string;
  value: string;
  onPress?: () => void;
  tint?: string;
  editable: boolean;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!editable}
      accessibilityRole={editable ? "button" : undefined}
      className={`min-h-[56px] flex-row items-center px-4 ${last ? "" : "border-b border-surface-elevated"}`}
    >
      <Icon name={icon} size={18} color={Colors.neutral} />
      <Text className="ml-3 flex-1 text-sm">{title}</Text>
      <Text
        numberOfLines={1}
        className="max-w-[48%] text-right text-sm"
        style={{ color: tint ?? Colors.textMuted }}
      >
        {value}
      </Text>
      <Icon name="chevron-right" size={17} color={Colors.neutral} />
    </Pressable>
  );
}

export default function ReminderDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { reminders, isReady, updateReminder, deleteReminder } = useReminders();
  const original = reminders.find((item) => item.id === id);
  const [draft, setDraft] = React.useState<Reminder | null>(
    original
      ? {
          ...original,
          date: new Date(original.date),
          tags: [...(original.tags ?? [])],
          attachments: [...(original.attachments ?? [])],
        }
      : null,
  );
  const [isEditing, setIsEditing] = React.useState(false);
  const [mode, setMode] = React.useState<SheetMode>("status");
  const sheet = React.useRef<BottomSheetModal>(null);

  const updateDraft = (update: Partial<Reminder>) =>
    setDraft((current) => (current ? { ...current, ...update } : current));
  const openStatus = () => {
    setMode("status");
    sheet.current?.present();
  };
  const openDate = () => {
    setMode("date");
    sheet.current?.present();
  };
  const openPriority = () => {
    setMode("priority");
    sheet.current?.present();
  };
  const openReminder = () => {
    setMode("reminder");
    sheet.current?.present();
  };
  const openRepeat = () => {
    setMode("repeat");
    sheet.current?.present();
  };
  const openCategory = () => {
    setMode("category");
    sheet.current?.present();
  };
  const openTags = () => {
    setMode("tags");
    sheet.current?.present();
  };
  const openAttachments = () => {
    setMode("attachments");
    sheet.current?.present();
  };
  const openDeleteConfirmation = () => {
    setMode("delete");
    sheet.current?.present();
  };
  const choose = <K extends keyof Reminder>(key: K, value: Reminder[K]) => {
    updateDraft({ [key]: value } as Pick<Reminder, K>);
    sheet.current?.dismiss();
  };
  const save = async () => {
    if (!draft) return;
    try {
      await updateReminder(draft);
      setIsEditing(false);
    } catch {
      Alert.alert("Não foi possível guardar", "Verifica o armazenamento disponível e tenta novamente.");
    }
  };
  const removeReminder = async () => {
    await deleteReminder(id);
    sheet.current?.dismiss();
    router.back();
  };
  const cancelEditing = () => {
    if (original) {
      setDraft({
        ...original,
        date: new Date(original.date),
        tags: [...(original.tags ?? [])],
        attachments: [...(original.attachments ?? [])],
      });
    }
    setIsEditing(false);
    sheet.current?.dismiss();
  };

  const addAttachments = async (mediaType: "images" | "videos") => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        "Permissão necessária",
        "Permite o acesso à biblioteca para anexar ficheiros.",
      );
      return;
    }
    sheet.current?.dismiss();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: [mediaType],
      allowsEditing: false,
      quality: 1,
    });
    if (result.canceled || !result.assets) return;
    const additions: ReminderAttachment[] = await Promise.all(result.assets.map(async (asset) => ({
      uri: await persistLocalFile(asset.uri, `reminder-${id}`),
      name: asset.fileName ?? undefined,
      type: asset.type === "video" ? "video" : "image",
    })));
    setDraft((current) =>
      current
        ? {
            ...current,
            attachments: [...(current.attachments ?? []), ...additions],
          }
        : current,
    );
  };

  if (!draft && !isReady)
    return <SafeAreaView edges={["top"]} className="flex-1 items-center justify-center bg-background"><Text className="text-text-muted">A carregar o lembrete…</Text></SafeAreaView>;

  if (!draft)
    return (
      <SafeAreaView
        edges={["top"]}
        className="flex-1 items-center justify-center bg-background"
      >
        <Text className="text-text-muted">Lembrete não encontrado.</Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-4 rounded-full bg-secondary px-5 py-3"
        >
          <Text>Voltar</Text>
        </Pressable>
      </SafeAreaView>
    );

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="flex-1 bg-background"
    >
      <View className="flex-row items-center justify-between px-4 py-3">
        {isEditing ? (
          <Pressable onPress={cancelEditing} className="px-2 py-2"><Text className="text-sm text-text-muted">Cancelar</Text></Pressable>
        ) : (
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Fechar"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-elevated"
          >
            <Icon name="close" color={Colors.textMuted} />
          </Pressable>
        )}
        <Text className="flex-1 px-2 text-center text-base font-bold">
          Detalhes do Lembrete
        </Text>
        <Pressable
          onPress={isEditing ? save : () => setIsEditing(true)}
          className="rounded-full bg-secondary px-4 py-2"
        >
          <Text className="text-sm font-semibold">{isEditing ? "Guardar" : "Editar"}</Text>
        </Pressable>
      </View>
      
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="mb-2 mt-4 text-xs text-text-muted">Descrição</Text>
        <View className="rounded-2xl bg-surface p-4">
          {isEditing ? (
            <>
              <TextInput
                value={draft.title}
                onChangeText={(title) => updateDraft({ title })}
                placeholder="Título do lembrete"
                placeholderTextColor={Colors.textMuted}
                className="text-lg font-bold text-white"
              />
              <TextInput
                value={draft.description ?? ""}
                onChangeText={(description) => updateDraft({ description })}
                placeholder="Adicionar descrição"
                placeholderTextColor={Colors.textMuted}
                multiline
                className="mt-2 min-h-12 text-sm leading-6 text-text-muted"
              />
            </>
          ) : (
            <>
              <Text className="text-lg font-bold">{draft.title}</Text>
              <Text className="mt-2 text-sm leading-6 text-text-muted">{draft.description || "Sem descrição."}</Text>
            </>
          )}
        </View>

        <View className="mt-4 overflow-hidden rounded-3xl bg-surface px-4">
          <Pressable
            onPress={isEditing ? openStatus : undefined}
            disabled={!isEditing}
            className="min-h-[56px] flex-row items-center border-b border-surface-elevated"
          >
            <View className={`h-6 w-6 items-center justify-center rounded-full ${draft.done ? "bg-success" : "bg-surface-elevated"}`}>
              <Icon
                name={draft.done ? "check" : "radio-button-unchecked"}
                size={15}
                color={draft.done ? Colors.primary : Colors.textMuted}
              />
            </View>
            <Text className="ml-3 flex-1 text-sm">Estado</Text>
            <View className={`flex-row items-center rounded-full px-3 py-2 ${draft.done ? "bg-success/15" : "bg-secondary/15"}`}>
              <Icon
                name={draft.done ? "undo" : "check"}
                size={15}
                color={draft.done ? Colors.success : Colors.secondary}
              />
              <Text className={`ml-1.5 text-xs font-semibold ${draft.done ? "text-success" : "text-secondary"}`}>
                {draft.done ? "Reabrir" : "Concluir"}
              </Text>
            </View>
          </Pressable>
          <DetailRow
            icon="flag"
            title="Prioridade"
            value={draft.priority ?? "Normal"}
            onPress={openPriority}
            editable={isEditing}
            tint={
              draft.priority === "Urgente" ? Colors.danger : Colors.secondary
            }
          />
          <DetailRow
            icon="event"
            title="Data de Vencimento"
            value={formatDate(draft.date)}
            onPress={isEditing ? openDate : undefined}
            editable={isEditing}
            tint={Colors.secondary}
          />
          <DetailRow
            icon="notifications-none"
            title="Lembrete"
            value={draft.reminder ?? "Nenhum"}
            onPress={isEditing ? openReminder : undefined}
            editable={isEditing}
          />
          <DetailRow
            icon="repeat"
            title="Repetir"
            value={draft.repeat ?? "Nunca"}
            onPress={isEditing ? openRepeat : undefined}
            editable={isEditing}
          />
          <DetailRow
            icon="folder-open"
            title="Categoria"
            value={draft.category ?? "Pessoal"}
            onPress={isEditing ? openCategory : undefined}
            editable={isEditing}
            tint={Colors.success}
          />
          <DetailRow
            icon="sell"
            title="Etiquetas"
            value={draft.tags?.length ? draft.tags.join(", ") : "Nenhuma"}
            onPress={isEditing ? openTags : undefined}
            editable={isEditing}
            last
          />
        </View>

        <Text className="mb-3 mt-6 text-sm font-semibold">Participantes</Text>
        <View className="flex-row items-center rounded-3xl bg-surface p-4">
          <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-surface-elevated">
            <Icon name="people-outline" size={20} color={Colors.textMuted} />
          </View>
          <View className="flex-1">
            <Text className="text-sm">Ainda sem colaboradores</Text>
            <Text className="mt-1 text-xs leading-5 text-text-muted">
              Convida outras pessoas para partilhar este lembrete.
            </Text>
          </View>
        </View>

        <View className="mb-3 mt-6 flex-row items-center justify-between">
          <Text className="text-sm font-semibold">Anexos</Text>
          {isEditing ? <Pressable
            onPress={openAttachments}
            className="flex-row items-center"
          >
            <Icon name="add" size={17} color={Colors.secondary} />
            <Text className="text-sm font-semibold text-secondary">
              Adicionar
            </Text>
          </Pressable> : null}
        </View>
        {draft.attachments?.length ? (
          <View className="flex-row flex-wrap gap-2">
            {draft.attachments.map((attachment, index) => (
              <View
                key={`${attachment.uri}-${index}`}
                className="h-24 w-24 overflow-hidden rounded-2xl bg-surface"
              >
                {attachment.type === "image" ? (
                  <Image
                    source={{ uri: attachment.uri }}
                    resizeMode="cover"
                    className="h-full w-full"
                  />
                ) : (
                  <View className="flex-1 items-center justify-center">
                    <Icon name="videocam" size={28} color={Colors.secondary} />
                    <Text
                      numberOfLines={2}
                      className="px-2 text-center text-[10px] text-text-muted"
                    >
                      {attachment.name ?? "Vídeo"}
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        ) : (
          <View className="flex-row items-center rounded-3xl bg-surface p-4">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-full bg-surface-elevated">
              <Icon name="attach-file" size={20} color={Colors.textMuted} />
            </View>
            <View>
              <Text className="text-sm">Ainda sem anexos</Text>
              <Text className="mt-1 text-xs text-text-muted">
                Adiciona ficheiros, capturas de ecrã ou links.
              </Text>
            </View>
          </View>
        )}
        {isEditing ? <Pressable onPress={openDeleteConfirmation} className="mt-7 flex-row items-center justify-center rounded-2xl border border-red-400/40 py-4"><Icon name="trash" size={18} color={Colors.danger} /><Text className="ml-2 font-semibold" style={{ color: Colors.danger }}>Apagar lembrete</Text></Pressable> : null}
      </ScrollView>

      <BottomSheetModal
        ref={sheet}
        snapPoints={mode === "date" ? ["80%"] : mode === "delete" ? ["35%"] : ["60%"]}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: Colors.surface }}
        handleIndicatorStyle={{ backgroundColor: Colors.neutral }}
        backdropComponent={(props) => (
          <BottomSheetBackdrop
            {...props}
            appearsOnIndex={0}
            disappearsOnIndex={-1}
            opacity={0.55}
          />
        )}
      >
        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
        >
          <Text className="mb-4 mt-2 text-lg font-bold">
            {
              {
                status: "Estado",
                date: "Data de vencimento",
                priority: "Prioridade",
                reminder: "Lembrete",
                repeat: "Repetir",
                category: "Categoria",
                tags: "Etiquetas",
                attachments: "Adicionar anexo",
                delete: "Apagar lembrete",
              }[mode]
            }
          </Text>
          {mode === "status" ? (
            <>
              {[
                [false, "Marcar como Ativo"],
                [true, "Marcar como Concluído"],
              ].map(([value, label]) => (
                <ChoiceRow
                  key={String(value)}
                  title={String(label)}
                  selected={draft.done === value}
                  onPress={() => choose("done", value as boolean)}
                />
              ))}
            </>
          ) : null}
          {mode === "date" ? (
            <>
              <Pressable
                onPress={() => choose("date", new Date())}
                className="mb-3 rounded-xl bg-surface-elevated px-4 py-3"
              >
                <Text className="text-center text-secondary">
                  Hoje, {formatTime(new Date())}
                </Text>
              </Pressable>
              <Calendar
                value={draft.date}
                onChange={(date) => updateDraft({ date })}
              />
              <Pressable
                onPress={() => sheet.current?.dismiss()}
                className="mt-4 items-center rounded-xl bg-secondary py-3"
              >
                <Text className="font-semibold">
                  Confirmar · {formatDate(draft.date)}
                </Text>
              </Pressable>
            </>
          ) : null}
          {mode === "priority"
            ? priorities.map((value) => (
                <ChoiceRow
                  key={value}
                  title={value ?? "Normal"}
                  selected={(draft.priority ?? "Normal") === value}
                  onPress={() => choose("priority", value)}
                />
              ))
            : null}
          {mode === "reminder"
            ? dateOptions.map((value) => (
                <ChoiceRow
                  key={value}
                  title={value}
                  selected={(draft.reminder ?? "Nenhum") === value}
                  onPress={() =>
                    choose("reminder", value === "Nenhum" ? undefined : value)
                  }
                />
              ))
            : null}
          {mode === "repeat"
            ? repeatOptions.map((value) => (
                <ChoiceRow
                  key={value}
                  title={value}
                  selected={(draft.repeat ?? "Nunca") === value}
                  onPress={() =>
                    choose("repeat", value === "Nunca" ? undefined : value)
                  }
                />
              ))
            : null}
          {mode === "category"
            ? categories.map((value) => (
                <ChoiceRow
                  key={value}
                  title={value}
                  selected={(draft.category ?? "Pessoal") === value}
                  onPress={() => choose("category", value)}
                />
              ))
            : null}
          {mode === "tags"
            ? tagOptions.map((tag) => {
                const selected = draft.tags?.includes(tag) ?? false;
                return (
                  <Pressable
                    key={tag}
                    onPress={() =>
                      updateDraft({
                        tags: selected
                          ? draft.tags?.filter((item) => item !== tag)
                          : [...(draft.tags ?? []), tag],
                      })
                    }
                    className="flex-row items-center justify-between border-b border-surface-elevated py-4"
                  >
                    <Text>{tag}</Text>
                    <Icon
                      name={selected ? "check-box" : "check-box-outline-blank"}
                      size={20}
                      color={selected ? Colors.secondary : Colors.neutral}
                    />
                  </Pressable>
                );
              })
            : null}
          {mode === "attachments" ? (
            <>
              <Pressable
                onPress={() => addAttachments("images")}
                className="flex-row items-center border-b border-surface-elevated py-4"
              >
                <Icon name="image" color={Colors.secondary} />
                <Text className="ml-3">Escolher fotos</Text>
              </Pressable>
              <Pressable
                onPress={() => addAttachments("videos")}
                className="flex-row items-center py-4"
              >
                <Icon name="videocam" color={Colors.secondary} />
                <Text className="ml-3">Escolher vídeos</Text>
              </Pressable>
            </>
          ) : null}
          {mode === "delete" ? (
            <View>
              <Text className="mb-5 text-sm leading-6 text-text-muted">
                Queres apagar “{draft.title}”? Esta ação não pode ser desfeita.
              </Text>
              <View className="flex-row gap-3">
                <Button
                  label="Cancelar"
                  variant="secondary"
                  onPress={() => sheet.current?.dismiss()}
                  className="flex-1"
                />
                <Button
                  label="Apagar"
                  variant="danger"
                  icon="trash"
                  onPress={() => void removeReminder()}
                  className="flex-1"
                />
              </View>
            </View>
          ) : null}
        </BottomSheetScrollView>
      </BottomSheetModal>
    </SafeAreaView>
  );
}
