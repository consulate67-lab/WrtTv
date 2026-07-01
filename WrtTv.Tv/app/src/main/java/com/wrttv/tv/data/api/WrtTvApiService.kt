package com.wrttv.tv.data.api

import com.wrttv.tv.data.model.*
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface WrtTvApiService {

    @GET("companies")
    suspend fun getCompanies(): List<Company>

    @GET("companies/{id}")
    suspend fun getCompany(@Path("id") id: Int): Company

    @GET("processes")
    suspend fun getProcesses(@Query("companyId") companyId: Int? = null): List<Process>

    @GET("processes/{id}")
    suspend fun getProcess(@Path("id") id: Int): Process

    @GET("machines")
    suspend fun getMachines(@Query("companyId") companyId: Int? = null): List<Machine>

    @GET("machines/{id}")
    suspend fun getMachine(@Path("id") id: Int): Machine

    @GET("personnel")
    suspend fun getPersonnel(@Query("companyId") companyId: Int? = null): List<Personnel>

    @GET("personnel/{id}")
    suspend fun getPersonnelById(@Path("id") id: Int): Personnel
}
