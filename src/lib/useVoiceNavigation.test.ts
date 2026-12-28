import { parseVoiceCommand, getWakeWordAliases } from './useVoiceNavigation';

describe('useVoiceNavigation — Strict Configurable Wake Word Parser', () => {
  it('rejects bare commands without the configured wake word', () => {
    expect(parseVoiceCommand('next', 'Chef')).toEqual({
      matched: false,
      action: null,
      reason: 'missing_wake_word',
    });
    expect(parseVoiceCommand('done', 'Chef')).toEqual({
      matched: false,
      action: null,
      reason: 'missing_wake_word',
    });
    expect(parseVoiceCommand('start timer', 'Chef')).toEqual({
      matched: false,
      action: null,
      reason: 'missing_wake_word',
    });
    expect(parseVoiceCommand('adutha step please', 'Chef')).toEqual({
      matched: false,
      action: null,
      reason: 'missing_wake_word',
    });
  });

  it('executes commands when prefixed with default wake word "Chef" or "Hey Chef"', () => {
    expect(parseVoiceCommand('Chef next', 'Chef')).toMatchObject({
      matched: true,
      action: 'next',
    });
    expect(parseVoiceCommand('Hey Chef, go next!', 'Chef')).toMatchObject({
      matched: true,
      action: 'next',
    });
    expect(parseVoiceCommand('Chef, mark complete', 'Chef')).toMatchObject({
      matched: true,
      action: 'complete',
    });
    expect(parseVoiceCommand('Okay Chef start timer', 'Chef')).toMatchObject({
      matched: true,
      action: 'startTimer',
    });
    expect(parseVoiceCommand('Chef pause timer', 'Chef')).toMatchObject({
      matched: true,
      action: 'pauseTimer',
    });
    expect(parseVoiceCommand('Chef previous', 'Chef')).toMatchObject({
      matched: true,
      action: 'previous',
    });
  });

  it('supports custom wake words including "Sous Chef" and its STT phonetic aliases', () => {
    expect(getWakeWordAliases('Sous Chef')).toEqual(
      expect.arrayContaining(['sous chef', 'so chef', 'sue chef'])
    );

    expect(parseVoiceCommand('Sous Chef go next', 'Sous Chef')).toMatchObject({
      matched: true,
      action: 'next',
    });
    expect(parseVoiceCommand('sue chef start timer', 'Sous Chef')).toMatchObject({
      matched: true,
      action: 'startTimer',
    });
    expect(parseVoiceCommand('so chef done', 'Sous Chef')).toMatchObject({
      matched: true,
      action: 'complete',
    });
    expect(parseVoiceCommand('next', 'Sous Chef').reason).toBe('missing_wake_word');
  });

  it('respects arbitrary custom wake names like "Kitchen" or "Jarvis"', () => {
    expect(parseVoiceCommand('Hey Kitchen, next step', 'Kitchen')).toMatchObject({
      matched: true,
      action: 'next',
    });
    expect(parseVoiceCommand('Chef next', 'Kitchen').reason).toBe('missing_wake_word');
  });
});
