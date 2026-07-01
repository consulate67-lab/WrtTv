package com.wrttv.tv.util

import android.content.Context
import android.content.SharedPreferences
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import com.wrttv.tv.data.model.Company

object PreferencesManager {

    private const val PREFS_NAME = "wrttv_prefs"
    private const val KEY_SERVER_URL = "server_url"
    private const val KEY_COMPANY_ID = "company_id"
    private const val KEY_REFRESH_INTERVAL = "refresh_interval"
    private const val KEY_COMPANY_DATA = "company_data"

    private lateinit var prefs: SharedPreferences
    private lateinit var gson: Gson

    fun init(context: Context) {
        prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        gson = Gson()
    }

    var serverUrl: String
        get() = prefs.getString(KEY_SERVER_URL, "http://localhost:5240") ?: "http://localhost:5240"
        set(value) = prefs.edit().putString(KEY_SERVER_URL, value).apply()

    var companyId: Int
        get() = prefs.getInt(KEY_COMPANY_ID, -1)
        set(value) = prefs.edit().putInt(KEY_COMPANY_ID, value).apply()

    var refreshInterval: Int
        get() = prefs.getInt(KEY_REFRESH_INTERVAL, 60) // seconds
        set(value) = prefs.edit().putInt(KEY_REFRESH_INTERVAL, value).apply()

    fun saveCompany(company: Company) {
        val json = gson.toJson(company)
        prefs.edit().putString(KEY_COMPANY_DATA, json).apply()
    }

    fun getCompany(): Company? {
        val json = prefs.getString(KEY_COMPANY_DATA, null) ?: return null
        return try {
            gson.fromJson(json, Company::class.java)
        } catch (e: Exception) {
            null
        }
    }

    fun saveCompanies(companies: List<Company>) {
        val json = gson.toJson(companies)
        prefs.edit().putString("companies_list", json).apply()
    }

    fun getCompanies(): List<Company> {
        val json = prefs.getString("companies_list", null) ?: return emptyList()
        return try {
            val type = object : TypeToken<List<Company>>() {}.type
            gson.fromJson(json, type)
        } catch (e: Exception) {
            emptyList()
        }
    }
}
