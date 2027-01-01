<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Template;
use App\Services\PrivateFileService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TemplateController extends Controller
{
    public function __construct(private readonly PrivateFileService $files) {}

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'nama' => ['nullable', 'string', 'max:255'],
            'file' => ['required', 'file', 'mimes:docx', 'max:10240'],
        ], [
            'file.required' => 'Berkas templat .DOCX wajib dipilih.',
            'file.mimes' => 'Templat harus berformat .DOCX.',
            'file.max' => 'Ukuran templat maksimal 10 MB.',
        ]);

        $category = Category::findOrFail($validated['category_id']);
        $periodSeg = $this->files->periodSegment();
        $stored = $this->files->store($request->file('file'), "{$periodSeg}/templat-{$category->kode}");

        $template = DB::transaction(function () use ($validated, $category, $stored) {
            $nextVersion = (int) Template::where('category_id', $category->id)->max('versi') + 1;

            Template::where('category_id', $category->id)->update(['aktif' => false]);

            return Template::create([
                'category_id' => $category->id,
                'nama' => $validated['nama'] ?: 'Templat '.$category->nama,
                'versi' => $nextVersion,
                'path' => $stored['path'],
                'aktif' => true,
            ]);
        });

        $this->files->log('Unggah Versi Templat DOCX', 'templates', $template->id, [
            'kode' => $category->kode,
            'nama' => $template->nama,
            'versi' => $template->versi,
        ]);

        return back()->with('success', [
            'variant' => 'letter',
            'title' => 'Aksi Persuratan Berhasil',
            'message' => 'Templat DOCX versi v'.$template->versi.' berhasil diunggah & dicatat di riwayat surat.',
        ]);
    }
}
