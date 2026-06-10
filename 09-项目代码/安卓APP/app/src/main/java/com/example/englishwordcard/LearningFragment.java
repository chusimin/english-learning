package com.example.englishwordcard;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Button;
import android.widget.TextView;
import androidx.fragment.app.Fragment;

import com.example.englishwordcard.api.ApiClient;
import com.example.englishwordcard.api.ApiInterface;
import com.example.englishwordcard.model.Word;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LearningFragment extends Fragment {

    private TextView tvWord, tvMeaning, tvPronunciation, tvExample;
    private Button btnFlip, btnNext;
    private List<Word> wordList;
    private int currentWordIndex = 0;
    private boolean isFlipped = false;

    public LearningFragment() {
        // Required empty public constructor
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        // Inflate the layout for this fragment
        View view = inflater.inflate(R.layout.fragment_learning, container, false);

        // 初始化控件
        tvWord = view.findViewById(R.id.tv_word);
        tvMeaning = view.findViewById(R.id.tv_meaning);
        tvPronunciation = view.findViewById(R.id.tv_pronunciation);
        tvExample = view.findViewById(R.id.tv_example);
        btnFlip = view.findViewById(R.id.btn_flip);
        btnNext = view.findViewById(R.id.btn_next);

        // 加载单词数据
        loadWords();

        // 翻转按钮点击事件
        btnFlip.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                flipCard();
            }
        });

        // 下一个按钮点击事件
        btnNext.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                nextWord();
            }
        });

        return view;
    }

    // 加载单词数据
    private void loadWords() {
        ApiInterface apiInterface = ApiClient.getClient().create(ApiInterface.class);
        Call<List<Word>> call = apiInterface.getWords();

        call.enqueue(new Callback<List<Word>>() {
            @Override
            public void onResponse(Call<List<Word>> call, Response<List<Word>> response) {
                if (response.isSuccessful() && response.body() != null) {
                    wordList = response.body();
                    if (!wordList.isEmpty()) {
                        showWord(wordList.get(0));
                    }
                }
            }

            @Override
            public void onFailure(Call<List<Word>> call, Throwable t) {
                // 处理失败情况
            }
        });
    }

    // 显示单词
    private void showWord(Word word) {
        tvWord.setText(word.getWord());
        tvMeaning.setText(word.getMeaning());
        tvPronunciation.setText(word.getPronunciation());
        tvExample.setText(word.getExample());

        // 重置卡片状态
        isFlipped = false;
        tvMeaning.setVisibility(View.GONE);
        tvPronunciation.setVisibility(View.GONE);
        tvExample.setVisibility(View.GONE);
    }

    // 翻转卡片
    private void flipCard() {
        if (isFlipped) {
            // 翻回正面
            tvMeaning.setVisibility(View.GONE);
            tvPronunciation.setVisibility(View.GONE);
            tvExample.setVisibility(View.GONE);
        } else {
            // 翻到背面
            tvMeaning.setVisibility(View.VISIBLE);
            tvPronunciation.setVisibility(View.VISIBLE);
            tvExample.setVisibility(View.VISIBLE);
        }
        isFlipped = !isFlipped;

        // 添加翻转动画
        Animation animation = AnimationUtils.loadAnimation(getContext(), android.R.anim.fade_in);
        tvWord.startAnimation(animation);
        tvMeaning.startAnimation(animation);
        tvPronunciation.startAnimation(animation);
        tvExample.startAnimation(animation);
    }

    // 下一个单词
    private void nextWord() {
        if (wordList != null && !wordList.isEmpty()) {
            currentWordIndex = (currentWordIndex + 1) % wordList.size();
            showWord(wordList.get(currentWordIndex));
        }
    }
}