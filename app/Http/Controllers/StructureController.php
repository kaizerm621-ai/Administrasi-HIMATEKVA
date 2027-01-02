<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\OrganizationStructure;
use App\Models\Period;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StructureController extends Controller
{
    public function index(Request $request): Response
    {
        $period = Period::where('nama', '2026/2027')->first()
            ?? Period::where('status', 'aktif')->first();

        $members = $period
            ? OrganizationStructure::where('period_id', $period->id)
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map(fn (OrganizationStructure $m) => [
                    'id' => $m->id,
                    'kategori' => $m->kategori,
                    'divisi' => $m->divisi,
                    'jabatan' => $m->jabatan,
                    'nama' => $m->nama,
                    'urutan' => $m->urutan,
                ])
            : collect();

        $pembina = $members->where('kategori', 'Pembina')->values();
        $bph = $members->where('kategori', 'BPH')->values();
        $mpk = $members->where('kategori', 'MPK')->values();

        $bidangGroups = $members
            ->where('kategori', 'Bidang')
            ->groupBy('divisi')
            ->map(function ($items, $divisi) {
                $koordinator = $items->first(fn ($i) => stripos($i['jabatan'], 'Koordinator') !== false);
                $anggota = $items->filter(fn ($i) => $koordinator === null || $i['id'] !== $koordinator['id'])->values();

                return [
                    'divisi' => $divisi ?: 'Bidang',
                    'koordinator' => $koordinator,
                    'anggota' => $anggota,
                    'total' => $items->count(),
                ];
            })
            ->values();

        return Inertia::render('StrukturOrganisasi/Index', [
            'skInfo' => [
                'nomor_sk' => '169/UN55.F8/HK.03.01/2026',
                'masa_bakti' => '09 Oktober 2026 – Desember 2027',
                'periode' => $period?->nama ? str_replace('/', '–', $period->nama) : '2026–2027',
                'ditetapkan' => '09 Oktober 2026',
            ],
            'pembina' => $pembina,
            'bph' => $bph,
            'bidangGroups' => $bidangGroups,
            'mpk' => $mpk,
            'totalMembers' => $members->count(),
            'canManage' => (bool) $request->user()?->isAdmin(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $period = Period::where('nama', '2026/2027')->first()
            ?? Period::where('status', 'aktif')->firstOrFail();

        $validated = $request->validate([
            'kategori' => ['required', Rule::in(['Pembina', 'BPH', 'Bidang', 'MPK'])],
            'divisi' => ['nullable', 'string', 'max:255'],
            'jabatan' => ['required', 'string', 'max:255'],
            'nama' => ['required', 'string', 'max:255'],
            'urutan' => ['nullable', 'integer', 'min:1', 'max:9999'],
        ]);

        $nextUrutan = $validated['urutan']
            ?? ((int) OrganizationStructure::where('period_id', $period->id)->max('urutan') + 1);

        $divisi = trim((string) ($validated['divisi'] ?? ''));
        if ($divisi === '') {
            $divisi = match ($validated['kategori']) {
                'Pembina' => 'Pimpinan & Pembina',
                'BPH' => 'BPH Inti',
                'MPK' => 'Majelis Pengawas dan Konsultasi (MPK)',
                default => 'Bidang Umum',
            };
        }

        $member = OrganizationStructure::create([
            'period_id' => $period->id,
            'kategori' => $validated['kategori'],
            'divisi' => $divisi,
            'jabatan' => trim($validated['jabatan']),
            'nama' => trim($validated['nama']),
            'urutan' => $nextUrutan,
        ]);

        ActivityLog::record(
            'create',
            'Organisasi',
            "Menambahkan {$member->nama} ({$member->jabatan} - {$member->divisi}) ke Struktur Organisasi",
            $request->user()->id,
            $request->ip()
        );

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Anggota Ditambahkan',
            'message' => "{$member->nama} berhasil ditambahkan ke struktur organisasi.",
        ]);
    }

    public function update(Request $request, OrganizationStructure $member): RedirectResponse
    {
        $validated = $request->validate([
            'kategori' => ['required', Rule::in(['Pembina', 'BPH', 'Bidang', 'MPK'])],
            'divisi' => ['nullable', 'string', 'max:255'],
            'jabatan' => ['required', 'string', 'max:255'],
            'nama' => ['required', 'string', 'max:255'],
            'urutan' => ['nullable', 'integer', 'min:1', 'max:9999'],
        ]);

        $divisi = trim((string) ($validated['divisi'] ?? '')) ?: $member->divisi;

        $member->update([
            'kategori' => $validated['kategori'],
            'divisi' => $divisi,
            'jabatan' => trim($validated['jabatan']),
            'nama' => trim($validated['nama']),
            'urutan' => $validated['urutan'] ?? $member->urutan,
        ]);

        ActivityLog::record(
            'update',
            'Organisasi',
            "Memperbarui data {$member->nama} ({$member->jabatan}) di Struktur Organisasi",
            $request->user()->id,
            $request->ip()
        );

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Data Diperbarui',
            'message' => "Data {$member->nama} berhasil diperbarui.",
        ]);
    }

    public function destroy(Request $request, OrganizationStructure $member): RedirectResponse
    {
        $nama = $member->nama;
        $jabatan = $member->jabatan;
        $member->delete();

        ActivityLog::record(
            'delete',
            'Organisasi',
            "Menghapus {$nama} ({$jabatan}) dari Struktur Organisasi",
            $request->user()->id,
            $request->ip()
        );

        return back()->with('success', [
            'variant' => 'settings',
            'title' => 'Anggota Dihapus',
            'message' => "{$nama} telah dihapus dari struktur organisasi.",
        ]);
    }
}
