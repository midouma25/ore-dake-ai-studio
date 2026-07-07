from pedalboard.io import AudioFile
from pedalboard import Pedalboard, Compressor, HighpassFilter, Reverb, Gain

def apply_effects(input_path, output_path, effects_config):
    print(f"[Python] Loading audio file: {input_path}")
    
    with AudioFile(input_path) as f:
        audio = f.read(f.frames)
        sample_rate = f.samplerate
        num_channels = f.num_channels

    board = Pedalboard([])
    
    # 🎛️ 1. إعدادات الكومبريسور الديناميكية
    comp_config = effects_config.get('compressor')
    if comp_config and comp_config.get('active'):
        threshold = float(comp_config.get('threshold', -15.0))
        ratio = float(comp_config.get('ratio', 4.0))
        board.append(Compressor(threshold_db=threshold, ratio=ratio))
        print(f"[Python] Added: Compressor (Thresh: {threshold}dB, Ratio: {ratio})")
        
    # 🎛️ 2. إعدادات الـ EQ الديناميكية
    eq_config = effects_config.get('eq_highpass')
    if eq_config and eq_config.get('active'):
        cutoff = float(eq_config.get('cutoff', 80.0))
        board.append(HighpassFilter(cutoff_frequency_hz=cutoff))
        print(f"[Python] Added: Highpass Filter ({cutoff}Hz)")
        
    # 🎛️ 3. إعدادات الـ Reverb الديناميكية
    reverb_config = effects_config.get('reverb')
    if reverb_config and reverb_config.get('active'):
        room_size = float(reverb_config.get('room_size', 0.6))
        damping = float(reverb_config.get('damping', 0.5))
        board.append(Reverb(room_size=room_size, damping=damping))
        print(f"[Python] Added: Studio Reverb (Room: {room_size})")

    board.append(Gain(gain_db=2.0))

    print("[Python] Processing audio...")
    effected_audio = board(audio, sample_rate)
    
    with AudioFile(output_path, 'w', sample_rate, num_channels) as f:
        f.write(effected_audio)
        
    return True