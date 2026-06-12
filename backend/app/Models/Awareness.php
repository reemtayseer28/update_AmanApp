<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Awareness extends Model
{
   protected $fillable = ['title', 'content', 'type', 'url', 'image', 'is_active', 'audience'];
    protected $table = 'awareness';
}