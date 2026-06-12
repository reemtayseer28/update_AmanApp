<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;
protected $casts = [
    'images' => 'array',
    'extra_data' => 'array',
];
   protected $fillable = [
    'user_id',
    'type',
    'title',
    'description',
    'location',
    'priority',
    'status',
    'reply',
    'officer_id',
    'extra_data',
    'images',
];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
