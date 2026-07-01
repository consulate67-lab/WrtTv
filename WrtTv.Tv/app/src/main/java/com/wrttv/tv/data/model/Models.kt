package com.wrttv.tv.data.model

import com.google.gson.annotations.SerializedName

data class Company(
    val id: Int,
    val name: String,
    val address: String?,
    val phone: String?,
    val email: String?,
    @SerializedName("rentalDurationMinutes")
    val rentalDurationMinutes: Int,
    @SerializedName("defaultErpConnectionId")
    val erpConnectionId: Int?,
    @SerializedName("defaultErpConnectionName")
    val erpConnectionName: String?,
    @SerializedName("isActive")
    val isActive: Boolean
)

data class Process(
    val id: Int,
    val code: String,
    val name: String,
    val description: String?,
    @SerializedName("erpProcessCode")
    val erpProcessCode: String?,
    @SerializedName("isActive")
    val isActive: Boolean,
    @SerializedName("companyId")
    val companyId: Int,
    @SerializedName("companyName")
    val companyName: String?
)

data class Machine(
    val id: Int,
    val code: String,
    val name: String,
    val description: String?,
    @SerializedName("erpMachineCode")
    val erpMachineCode: String?,
    @SerializedName("isActive")
    val isActive: Boolean,
    @SerializedName("companyId")
    val companyId: Int,
    @SerializedName("companyName")
    val companyName: String?
)

data class Personnel(
    val id: Int,
    val code: String,
    val name: String,
    val department: String?,
    @SerializedName("erpPersonnelCode")
    val erpPersonnelCode: String?,
    @SerializedName("isActive")
    val isActive: Boolean,
    @SerializedName("companyId")
    val companyId: Int,
    @SerializedName("companyName")
    val companyName: String?
)

// ERP Data models
data class ErpJobOrder(
    @SerializedName("IsEmriNo")
    val jobOrderNo: String,
    @SerializedName("ProsesAdi")
    val processName: String?,
    @SerializedName("MakineAdi")
    val machineName: String?,
    @SerializedName("PersonelAdi")
    val personnelName: String?,
    @SerializedName("Miktar")
    val quantity: Int,
    @SerializedName("TamamlananMiktar")
    val completedQuantity: Int,
    @SerializedName("Birim")
    val unit: String?,
    @SerializedName("Durum")
    val status: String?,
    @SerializedName("BaslamaTarihi")
    val startDate: String?,
    @SerializedName("BitisTarihi")
    val endDate: String?
)

data class JobOrderSummary(
    val type: String, // "process", "machine", "personnel"
    val code: String,
    val name: String,
    val totalOrders: Int,
    val completedOrders: Int,
    val inProgressOrders: Int,
    val totalQuantity: Int,
    val completedQuantity: Int,
    val companyName: String
)
