<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LostFoundItem extends Model
{
    protected $fillable = ['user_id', 'category_id', 'type', 'location', 'dynamic_data', 'status'];

    protected $casts = [
        'dynamic_data' => 'array',
    ];

    public function category() {
        return $this->belongsTo(ItemCategory::class);
    }

    public function user() {
        return $this->belongsTo(User::class);
    }
}

