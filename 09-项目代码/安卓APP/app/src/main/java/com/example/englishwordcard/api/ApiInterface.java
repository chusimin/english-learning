package com.example.englishwordcard.api;

import com.example.englishwordcard.model.User;
import com.example.englishwordcard.model.Word;
import com.example.englishwordcard.model.Battle;
import com.example.englishwordcard.model.Score;
import com.example.englishwordcard.model.LoginResponse;
import com.example.englishwordcard.model.RegisterResponse;

import java.util.List;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.DELETE;
import retrofit2.http.Path;
import retrofit2.http.Header;

public interface ApiInterface {

    // 用户认证
    @POST("auth/register")
    Call<RegisterResponse> register(@Body User user);

    @POST("auth/login")
    Call<LoginResponse> login(@Body User user);

    @GET("auth/me")
    Call<User> getCurrentUser(@Header("Authorization") String token);

    // 单词管理
    @GET("words")
    Call<List<Word>> getWords();

    @GET("words/{id}")
    Call<Word> getWordById(@Path("id") int id);

    @POST("words")
    Call<Word> createWord(@Body Word word);

    @PUT("words/{id}")
    Call<Word> updateWord(@Path("id") int id, @Body Word word);

    @DELETE("words/{id}")
    Call<Void> deleteWord(@Path("id") int id);

    @GET("words/category/{category}")
    Call<List<Word>> getWordsByCategory(@Path("category") String category);

    // 对战系统
    @POST("battle")
    Call<Battle> createBattle(@Body Battle battle);

    @GET("battle")
    Call<List<Battle>> getBattles();

    @GET("battle/{id}")
    Call<Battle> getBattleById(@Path("id") int id);

    @PUT("battle/{id}")
    Call<Battle> updateBattle(@Path("id") int id, @Body Battle battle);

    @GET("battle/user/{userId}")
    Call<List<Battle>> getBattlesByUser(@Path("userId") int userId);

    // 积分系统
    @POST("score")
    Call<Score> createScore(@Body Score score);

    @GET("score/user/{userId}")
    Call<List<Score>> getScoresByUser(@Path("userId") int userId);

    @GET("score/user/{userId}/total")
    Call<Score> getTotalScore(@Path("userId") int userId);

}