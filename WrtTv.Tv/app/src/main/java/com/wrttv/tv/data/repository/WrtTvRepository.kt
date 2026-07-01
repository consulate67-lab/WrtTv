package com.wrttv.tv.data.repository

import com.wrttv.tv.data.api.ApiClient
import com.wrttv.tv.data.model.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class WrtTvRepository {

    private val api = ApiClient.getApiService()

    suspend fun getCompanies(): Result<List<Company>> = withContext(Dispatchers.IO) {
        try {
            val companies = api.getCompanies()
            Result.success(companies)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getCompany(id: Int): Result<Company> = withContext(Dispatchers.IO) {
        try {
            val company = api.getCompany(id)
            Result.success(company)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getProcesses(companyId: Int? = null): Result<List<Process>> = withContext(Dispatchers.IO) {
        try {
            val processes = api.getProcesses(companyId)
            Result.success(processes)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getProcess(id: Int): Result<Process> = withContext(Dispatchers.IO) {
        try {
            val process = api.getProcess(id)
            Result.success(process)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMachines(companyId: Int? = null): Result<List<Machine>> = withContext(Dispatchers.IO) {
        try {
            val machines = api.getMachines(companyId)
            Result.success(machines)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getMachine(id: Int): Result<Machine> = withContext(Dispatchers.IO) {
        try {
            val machine = api.getMachine(id)
            Result.success(machine)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPersonnel(companyId: Int? = null): Result<List<Personnel>> = withContext(Dispatchers.IO) {
        try {
            val personnel = api.getPersonnel(companyId)
            Result.success(personnel)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPersonnelById(id: Int): Result<Personnel> = withContext(Dispatchers.IO) {
        try {
            val personnel = api.getPersonnelById(id)
            Result.success(personnel)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    // Simüle edilmiş ERP verisi - gerçek ERP entegrasyonu için burayı değiştir
    fun getMockJobOrders(process: Process, company: Company): List<JobOrderSummary> {
        return listOf(
            JobOrderSummary(
                type = "process",
                code = process.code,
                name = process.name,
                totalOrders = (5..20).random(),
                completedOrders = (1..10).random(),
                inProgressOrders = (1..5).random(),
                totalQuantity = (50..500).random(),
                completedQuantity = (20..300).random(),
                companyName = company.name
            )
        )
    }

    fun getMockJobOrdersForMachine(machine: Machine, company: Company): List<JobOrderSummary> {
        return listOf(
            JobOrderSummary(
                type = "machine",
                code = machine.code,
                name = machine.name,
                totalOrders = (5..20).random(),
                completedOrders = (1..10).random(),
                inProgressOrders = (1..5).random(),
                totalQuantity = (50..500).random(),
                completedQuantity = (20..300).random(),
                companyName = company.name
            )
        )
    }

    fun getMockJobOrdersForPersonnel(personnel: Personnel, company: Company): List<JobOrderSummary> {
        return listOf(
            JobOrderSummary(
                type = "personnel",
                code = personnel.code,
                name = personnel.name,
                totalOrders = (5..20).random(),
                completedOrders = (1..10).random(),
                inProgressOrders = (1..5).random(),
                totalQuantity = (50..500).random(),
                completedQuantity = (20..300).random(),
                companyName = company.name
            )
        )
    }
}
