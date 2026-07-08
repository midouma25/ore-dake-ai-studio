from pedalboard.io import AudioFile
from pedalboard import Pedalboard, Compressor, HighpassFilter, LowpassFilter, PeakFilter, NoiseGate, PitchShift, Delay, Reverb, Gain
import os

try:
    from df.enhance import enhance, init_df, load_audio, save_audio
    AI_AVAILABLE = True
except ImportError:
    AI_AVAILABLE = False

def apply_effects(input_path, output_path, effects_config):
    current_input = input_path
    
    # 🧠 1. الذكاء الاصطناعي لعزل الضوضاء
    ai_config = effects_config.get('deepfilter')
    if ai_config and ai_config.get('active') and AI_AVAILABLE:
        model, df_state, _ = init_df()
        audio, _ = load_audio(current_input, sr=df_state.sr())
        enhanced_audio = enhance(model, df_state, audio)
        temp_ai_path = current_input.replace('.wav', '_ai_cleaned.wav')
        save_audio(temp_ai_path, enhanced_audio, df_state.sr())
        current_input = temp_ai_path

    # 🎛️ فتح الملف لبدء تطبيق الـ Full Effects Rack
    with AudioFile(current_input) as f:
        audio = f.read(f.frames)
        sample_rate = f.samplerate
        num_channels = f.num_channels

    board = Pedalboard([])
    
    # [1] بوابة الضوضاء (Noise Gate)
    gate_config = effects_config.get('noise_gate')
    if gate_config and gate_config.get('active'):
        board.append(NoiseGate(threshold_db=float(gate_config.get('threshold', -40.0))))
        print("[Python] Added: Noise Gate")

    # [2] الفلتر المعلمي (Parametric EQ)
    eq_config = effects_config.get('eq')
    if eq_config and eq_config.get('active'):
        # قطع الترددات المنخفضة (Highpass)
        if eq_config.get('highpass_active'):
            board.append(HighpassFilter(cutoff_frequency_hz=float(eq_config.get('highpass_cutoff', 80.0))))
        # تضخيم/تنعيم الترددات الوسطى (Peak Filter)
        board.append(PeakFilter(cutoff_frequency_hz=float(eq_config.get('mid_freq', 1000.0)), gain_db=float(eq_config.get('mid_gain', 0.0))))
        # قطع الترددات الحادة (Lowpass)
        if eq_config.get('lowpass_active'):
            board.append(LowpassFilter(cutoff_frequency_hz=float(eq_config.get('lowpass_cutoff', 12000.0))))
        print("[Python] Added: Parametric EQ Section")

    # [3] الضواغط (Compressor)
    comp_config = effects_config.get('compressor')
    if comp_config and comp_config.get('active'):
        board.append(Compressor(threshold_db=float(comp_config.get('threshold', -15.0)), ratio=float(comp_config.get('ratio', 4.0))))
        print("[Python] Added: Compressor")
        
    # [4] مغير الطبقة (Pitch Shifter)
    pitch_config = effects_config.get('pitch_shift')
    if pitch_config and pitch_config.get('active'):
        board.append(PitchShift(semitones=float(pitch_config.get('semitones', 0.0))))
        print("[Python] Added: Pitch Shifter")

    # [5] التكرار والصدى (Delay / Echo)
    delay_config = effects_config.get('delay')
    if delay_config and delay_config.get('active'):
        board.append(Delay(delay_seconds=float(delay_config.get('delay_time', 0.3)), feedback=float(delay_config.get('feedback', 0.4))))
        print("[Python] Added: Delay Echo")

    # [6] غلاف المكان (Studio Reverb)
    reverb_config = effects_config.get('reverb')
    if reverb_config and reverb_config.get('active'):
        board.append(Reverb(room_size=float(reverb_config.get('room_size', 0.5)), damping=float(reverb_config.get('damping', 0.5))))
        print("[Python] Added: Reverb")

    board.append(Gain(gain_db=1.5))

    # معالجة وحفظ الحصاد النهائي
    effected_audio = board(audio, sample_rate)
    with AudioFile(output_path, 'w', sample_rate, num_channels) as f:
        f.write(effected_audio)
        
    if current_input != input_path and os.path.exists(current_input):
        os.remove(current_input)
        
    return True