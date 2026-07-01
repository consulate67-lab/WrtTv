package com.wrttv.tv.data.api

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {

    private var baseUrl = "http://localhost:5240/api/"
    private var retrofit: Retrofit? = null
    private var apiService: WrtTvApiService? = null

    fun setBaseUrl(url: String) {
        if (!url.endsWith("/")) {
            baseUrl = "$url/api/"
        } else {
            baseUrl = "${url}api/"
        }
        retrofit = null
        apiService = null
    }

    fun getBaseUrl(): String = baseUrl.removeSuffix("api/")

    fun getApiService(): WrtTvApiService {
        if (apiService == null) {
            apiService = getRetrofit().create(WrtTvApiService::class.java)
        }
        return apiService!!
    }

    private fun getRetrofit(): Retrofit {
        if (retrofit == null) {
            val loggingInterceptor = HttpLoggingInterceptor().apply {
                level = HttpLoggingInterceptor.Level.BODY
            }

            val okHttpClient = OkHttpClient.Builder()
                .addInterceptor(loggingInterceptor)
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .build()

            retrofit = Retrofit.Builder()
                .baseUrl(baseUrl)
                .client(okHttpClient)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
        }
        return retrofit!!
    }
}
