<?php

namespace App\Http\Controllers;

use App\Models\VehicleBrand;
use App\Models\VehicleModel;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function getBrands()
    {
        return response()->json(VehicleBrand::orderBy('name')->get(['id', 'name']));
    }

    public function getModels($brandId)
    {
        return response()->json(VehicleModel::where('vehicle_brand_id', $brandId)->orderBy('name')->get(['id', 'name']));
    }

    public function getVersions($modelId)
    {
        $model = VehicleModel::find($modelId);
        if (!$model) {
            return response()->json([]);
        }
        return response()->json($model->versions()->orderBy('name')->get(['id', 'name']));
    }
}
