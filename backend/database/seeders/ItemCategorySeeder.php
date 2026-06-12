<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ItemCategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'وثائق',
                'icon' => '📄',
                'fields' => [
                    ['name' => 'document_type', 'label' => 'نوع الوثيقة (هوية، جواز سف، إلخ)', 'type' => 'text', 'required' => true],
                    ['name' => 'document_number', 'label' => 'رقم الوثيقة', 'type' => 'text', 'required' => false],
                    ['name' => 'name_on_document', 'label' => 'الاسم المكتوب عليها', 'type' => 'text', 'required' => true],
                ]
            ],
            [
                'name' => 'هاتف',
                'icon' => '📱',
                'fields' => [
                    ['name' => 'brand', 'label' => 'الشركة المصنعة (آبل، سامسونج، إلخ)', 'type' => 'text', 'required' => true],
                    ['name' => 'color', 'label' => 'لون الهاتف', 'type' => 'text', 'required' => true],
                    ['name' => 'imei', 'label' => 'الرقم التسلسلي (IMEI)', 'type' => 'text', 'required' => false],
                ]
            ],
            [
                'name' => 'محفظة',
                'icon' => '👛',
                'fields' => [
                    ['name' => 'color', 'label' => 'لون المحفظة', 'type' => 'text', 'required' => true],
                    ['name' => 'material', 'label' => 'نوع المادة (جلد، قماش)', 'type' => 'text', 'required' => false],
                    ['name' => 'contents', 'label' => 'أبرز المحتويات (نقود، بطاقات)', 'type' => 'text', 'required' => true],
                ]
            ],
            [
                'name' => 'مفاتيح',
                'icon' => '🔑',
                'fields' => [
                    ['name' => 'type', 'label' => 'نوع المفاتيح (سيارة، منزل)', 'type' => 'text', 'required' => true],
                    ['name' => 'count', 'label' => 'عدد المفاتيح تقريباً', 'type' => 'number', 'required' => false],
                    ['name' => 'keychain', 'label' => 'وصف الميدالية', 'type' => 'text', 'required' => false],
                ]
            ],
            [
                'name' => 'أخرى',
                'icon' => '📦',
                'fields' => [
                    ['name' => 'item_name', 'label' => 'اسم العنصر المفقود/الموجود', 'type' => 'text', 'required' => true],
                    ['name' => 'description', 'label' => 'وصف تفصيلي', 'type' => 'textarea', 'required' => true],
                ]
            ],
        ];

        foreach ($categories as $cat) {
            \App\Models\ItemCategory::create($cat);
        }
    }
}
