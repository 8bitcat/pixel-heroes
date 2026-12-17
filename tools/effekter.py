# Ljudeffekterna (Carl 17 dec: «ljudeffekterna är fortfarande blip blopp»): riktiga inspelade effekter ur
# ljudbiblioteket (D:/GamesProjects/ljudbibliotek, katalog.json) i stället för syntljudet. Bara CC0, så att filerna
# får ligga i repot (publikt, GitHub Pages) och i självuppdateringen.
#
# Varje effekt: lager ur biblioteket (start, längd, förskjutning, styrka) → mono 44,1 kHz → tystnaden i början bort
# → 3 ms intoning och kort uttoning → samma nivå (högsta 100 ms-RMS = MAL dBFS, topp högst −1 dBFS) → AAC 96 kbit/s.
#   python tools/effekter.py            gör alla
#   python tools/effekter.py tap door   gör några
#   python tools/effekter.py --lista    visar valen
import sys, os, json, subprocess, tempfile, wave
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = 'D:/GamesProjects/ljudbibliotek'
SR = 44100
MAL = -16.0          # dBFS, högsta 100 ms-RMS för en vanlig effekt (spelet sänker sedan med vol i play())

# namn: (lager, uttoning s, nivå relativt MAL dB, varför)
# lager: (id, start s, längd s|None, förskjutning s, styrka dB)
E = {
  'tap':         ([('kenney_impact_sounds_impactwood_light_000', 0, 0.12, 0, 0)], 0.04, -4, 'lätt knack i trä, varmt och kort (0,12 s)'),
  'oppna':       ([('kenney_rpg_audio_bookflip3', 0, None, 0, 0)], 0.05, -3, 'en sida vänds när en ruta öppnas'),
  'stang':       ([('kenney_rpg_audio_bookclose', 0, None, 0, 0)], 0.05, -3, 'en bok slås igen när rutan stängs'),
  'fel':         ([('kenney_rpg_audio_dropleather', 0, None, 0, 0)], 0.06, -2, 'en lädersäck som dunsar: mjukt «nej», inget surr'),
  'note_tear':   ([('kenney_casino_audio_cards_pack_open_2', 0, None, 0, 0)], 0.08, 0, 'papper som rivs när lappen tas från tavlan'),
  'door':        ([('kenney_rpg_audio_dooropen_1', 0, None, 0, 0)], 0.1, 0, 'trädörr som knarrar upp'),
  'coins':       ([('kenney_rpg_audio_handlecoins2', 0, None, 0, 0)], 0.05, 0, 'en näve mynt'),
  'chest':       ([('kenney_rpg_audio_metallatch', 0, None, 0, 0), ('kenney_rpg_audio_creak1', 0, None, 0.12, -2)], 0.1, 0, 'kistans regel och locket som knarrar'),
  'depart':      ([('kenney_music_jingles_jingles_pizzi04_pizzicato_jingles', 0, None, 0, 0)], 0.08, 0, 'pizzicato som tar ett glatt kliv uppåt: gruppen ger sig av'),
  'return':      ([('kenney_music_jingles_jingles_pizzi15_pizzicato_jingles', 0, None, 0, 0)], 0.1, 0, 'pizzicato upp och landar: alla hemma'),
  'levelup':     ([('kenney_music_jingles_jingles_pizzi02_pizzicato_jingles', 0, None, 0, 0)], 0.1, 0, 'stigande pizzicatoskala'),
  'equip':       ([('kenney_rpg_audio_handlesmallleather2', 0, None, 0, 0)], 0.05, -2, 'läder och spänne'),
  'fail':        ([('kenney_music_jingles_jingles_pizzi11_pizzicato_jingles', 0, None, 0, 0)], 0.1, -1, 'fallande pizzicato, snällt och inte surt'),
  'success':     ([('kenney_music_jingles_jingles_pizzi10_pizzicato_jingles', 0, None, 0, 0)], 0.1, 0, 'stigande pizzicato: lyckat'),
  'unlock':      ([('kenney_music_jingles_jingles_pizzi16_pizzicato_jingles', 0, None, 0, 0)], 0.08, 0, 'pizzicato upp en kvint'),
  'buy':         ([('kenney_rpg_audio_handlecoins', 0, None, 0, 0)], 0.08, 0, 'mynt som hälls upp (köp i butiken)'),
  'gift':        ([('magi_glitter_2', 0, 1.4, 0, 0)], 0.35, -1, 'magiskt glitter när gåvan öppnas'),
  'board_new':   ([('oga_100_cc0_sfx_bell_02', 0, None, 0, 0)], 0.08, -2, 'liten klocka: nya lappar / monster framför'),
  'quill':       ([('kenney_interface_sounds_scratch_001', 0, None, 0, 0)], 0.04, -6, 'kort raspande när sagan skrivs fram'),
  'heal':        ([('oga_magic_spell_sfx_magical_6_0', 0, None, 0, 0)], 0.25, -1, 'mjuk besvärjelse när prästen helar'),
  'bark_knight': ([('kenney_rpg_audio_drawknife1', 0, None, 0, 0)], 0.06, 0, 'svärd som dras'),
  'bark_witch':  ([('trollspo', 0, 1.0, 0, 0)], 0.3, -1, 'trollformel (första sekunden)'),
  'bark_thief':  ([('kenney_rpg_audio_knifeslice', 0, None, 0, 0)], 0.06, -1, 'kniv som snittar'),
  'bark_archer': ([('kenney_rpg_audio_creak3', 0, None, 0, 0)], 0.05, 0, 'bågsträngen som spänns'),
  'bark_priest': ([('oga_100_cc0_sfx_bell_01', 0, 0.9, 0, 0)], 0.3, -2, 'liten kyrkklocka'),
  'bark_smith':  ([('kenney_impact_sounds_impactbell_heavy_004', 0, None, 0, 0)], 0.06, -1, 'hammare mot städ'),
  'hit':         ([('oga_3_melee_sounds_sword_sound', 0, None, 0, 0)], 0.06, -2, 'svärdsslag i striden'),
  'zap':         ([('magi_glitter', 0, 0.42, 0, 0)], 0.15, -3, 'kort trolldomsglitter (häxans klot, prästens vatten)'),
  'arrow':       ([('oga_100_cc0_sfx_2_sfx100v2_air_03', 0, None, 0, 0)], 0.05, -2, 'pil som susar'),
  'blip':        ([('kenney_voiceover_pack_1_female', 0.03, 0.085, 0, 0)], 0.03, -8, 'en kort stavelse ur en röst; spelet slumpar tonhöjden'),
}

def katalog():
    k = json.load(open(os.path.join(LIB, 'katalog.json'), encoding='utf8'))
    return {x['id']: x for x in k['ljud']}

def las(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def rms100(a):
    w = int(SR * 0.1)
    if len(a) <= w: return np.sqrt((a ** 2).mean() + 1e-12)
    c = np.concatenate([[0], np.cumsum(a ** 2)])
    return np.sqrt(((c[w:] - c[:-w]) / w).max() + 1e-12)

def gor(namn, K):
    lager, ut_s, rel, _ = E[namn]
    delar = []
    for (i, st, ln, ofs, db) in lager:
        x = K[i]
        if 'CC0' not in x['licens'] or 'BY' in x['licens']: raise SystemExit(f'{namn}: {i} är inte ren CC0 ({x["licens"]})')
        a = las(os.path.join(LIB, x['fil']))[int(st * SR):]
        if ln: a = a[:int(ln * SR)]
        delar.append((a * 10 ** (db / 20), int(ofs * SR)))
    n = max(len(a) + o for a, o in delar)
    m = np.zeros(n)
    for a, o in delar: m[o:o + len(a)] += a
    # tystnaden (och bruset) i början bort: −38 dB under toppen, 1 ms marginal
    pk = np.abs(m).max() + 1e-12
    nz = np.nonzero(np.abs(m) > pk * 10 ** (-38 / 20))[0]
    m = m[max(0, nz[0] - int(0.001 * SR)): nz[-1] + 1]
    fi = int(0.003 * SR); m[:fi] *= np.linspace(0, 1, fi)
    fo = min(len(m) // 2, int(ut_s * SR)); m[-fo:] *= np.linspace(1, 0, fo) ** 2
    g = 10 ** ((MAL + rel) / 20) / rms100(m)
    g = min(g, 10 ** (-1 / 20) / (np.abs(m).max() + 1e-12))
    m *= g
    ut = os.path.join(ROOT, 'audio', 'sfx', f'{namn}.m4a')
    os.makedirs(os.path.dirname(ut), exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        wf = os.path.join(td, 'e.wav')
        with wave.open(wf, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(m, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wf, '-c:a', 'aac', '-b:a', '96k', '-ar', str(SR), '-ac', '1', '-movflags', '+faststart', ut], check=True)
    return len(m) / SR, 20 * np.log10(rms100(m)), 20 * np.log10(np.abs(m).max())

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--lista' in sys.argv:
        K = katalog()
        for n, (lager, _, _, varfor) in E.items():
            print(f"{n:12s} {' + '.join(l[0] for l in lager)}  ({K[lager[0][0]]['licens']}) – {varfor}")
        sys.exit()
    K = katalog()
    for n in (args or E):
        d, r, p = gor(n, K)
        print(f'{n:12s} {d:5.2f} s  RMS100 {r:6.1f} dBFS  topp {p:5.1f} dBFS')
