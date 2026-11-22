import { keyboardAvoidingBehavior } from '@/src/ui/keyboard';

// Android runs edge-to-edge: the window no longer resizes when the software
// keyboard opens, so the screen itself must shrink around it.
test('Android shrinks the screen so focused inputs stay visible', () => {
  expect(keyboardAvoidingBehavior('android')).toBe('height');
});

test('iOS keeps padding-based keyboard avoidance', () => {
  expect(keyboardAvoidingBehavior('ios')).toBe('padding');
});

test('web has no native keyboard to avoid', () => {
  expect(keyboardAvoidingBehavior('web')).toBeUndefined();
});
