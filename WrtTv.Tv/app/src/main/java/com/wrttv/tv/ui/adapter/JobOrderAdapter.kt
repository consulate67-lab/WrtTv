package com.wrttv.tv.ui.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.cardview.widget.CardView
import androidx.recyclerview.widget.RecyclerView
import com.wrttv.tv.R
import com.wrttv.tv.ui.main.MainActivity

class JobOrderAdapter(
    private val items: List<MainActivity.DisplayItem>,
    private val onItemClick: (MainActivity.DisplayItem) -> Unit
) : RecyclerView.Adapter<JobOrderAdapter.ViewHolder>() {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_job_order_card, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class ViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val cardView: CardView = itemView.findViewById(R.id.cardView)
        private val titleText: TextView = itemView.findViewById(R.id.titleText)
        private val subtitleText: TextView = itemView.findViewById(R.id.subtitleText)
        private val valueText: TextView = itemView.findViewById(R.id.valueText)
        private val value2Text: TextView = itemView.findViewById(R.id.value2Text)

        init {
            itemView.setOnClickListener {
                val pos = bindingAdapterPosition
                if (pos != RecyclerView.NO_POSITION) {
                    onItemClick(items[pos])
                }
            }
        }

        fun bind(item: MainActivity.DisplayItem) {
            titleText.text = item.title
            subtitleText.text = item.subtitle
            valueText.text = "ERP: ${item.value}"
            value2Text.text = if (item.value2.isNotEmpty()) item.value2 else ""
        }
    }
}
