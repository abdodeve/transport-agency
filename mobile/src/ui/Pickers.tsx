import React from 'react';
import { View } from 'react-native';

import { Input, InputField } from '../components/ui/input';
import { Pressable } from '../components/ui/pressable';
import { Text } from '../components/ui/text';
import fr from '../i18n/fr';

export type Option = { key: string; text: string };

/** Section label shared by every picker. */
export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Text size="sm" className="mb-1.5 font-semibold text-foreground">
      {children}
    </Text>
  );
}

/** A tappable row: used for suggestions and for single-choice option lists. */
export function OptionRow({
  text,
  selected,
  onPress,
}: {
  text: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityHint={selected ? fr.common.selected : undefined}
      className={`min-h-11 justify-center border-b border-border px-3 py-2.5 data-[active=true]:bg-secondary data-[hover=true]:bg-secondary ${
        selected ? 'bg-secondary' : 'bg-card'
      }`}
    >
      <Text className={selected ? 'font-bold text-primary' : 'text-foreground'}>{text}</Text>
    </Pressable>
  );
}

/** Single choice among a short list (locations, departure dates). */
export function OptionList({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: Option[];
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  return (
    <View className="mb-5">
      <FieldLabel>{label}</FieldLabel>
      <View className="overflow-hidden rounded-lg border border-border">
        {options.map((o) => (
          <OptionRow key={o.key} text={o.text} selected={o.key === selected} onPress={() => onSelect(o.key)} />
        ))}
      </View>
    </View>
  );
}

/**
 * Search input with a suggestion list. Once a value is picked, the field collapses to the
 * chosen value; pressing it clears the choice.
 */
export function Autocomplete({
  label,
  selectedText,
  onClear,
  query,
  onQueryChange,
  placeholder,
  open,
  options,
  emptyText,
  onPick,
  inputTestID,
  suggestionsTestID,
}: {
  label: string;
  selectedText: string | null;
  onClear: () => void;
  query: string;
  onQueryChange: (q: string) => void;
  placeholder: string;
  open: boolean;
  options: Option[];
  emptyText: string;
  onPick: (key: string) => void;
  inputTestID: string;
  suggestionsTestID: string;
}) {
  return (
    <View className="mb-5">
      <FieldLabel>{label}</FieldLabel>
      {selectedText ? (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel={`${label} : ${selectedText}`}
          className="min-h-12 justify-center rounded-lg border border-primary bg-secondary px-3 data-[active=true]:opacity-80"
        >
          <Text className="font-semibold text-primary">{selectedText}</Text>
        </Pressable>
      ) : (
        <>
          <Input className="min-h-12 bg-card">
            <InputField
              testID={inputTestID}
              value={query}
              onChangeText={onQueryChange}
              placeholder={placeholder}
              accessibilityLabel={label}
              autoCapitalize="none"
            />
          </Input>
          {open && (
            <View testID={suggestionsTestID} className="mt-1 overflow-hidden rounded-lg border border-border">
              {options.length === 0 ? (
                <Text className="p-3 text-muted-foreground">{emptyText}</Text>
              ) : (
                options.map((o) => <OptionRow key={o.key} text={o.text} onPress={() => onPick(o.key)} />)
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
